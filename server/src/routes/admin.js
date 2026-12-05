import express, { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { requireAuth, requireAdmin } from "../auth.js";
import { PAGE_NAMES, PAGE_DEFAULTS, loadPage } from "../pages.js";
import { catalogCache } from "../cache.js";
import { audit } from "../logger.js";
import { dropAdminCache } from "../auth.js";

const r = Router();
r.use(requireAuth, requireAdmin);

// Every successful admin write is audited and refreshes the cached public catalog.
r.use((req, res, next) => {
  if (req.method !== "GET") res.on("finish", () => { if (res.statusCode < 400) { catalogCache.clear(); audit(req, `${req.method} ${req.path}`); } });
  next();
});

// Server-side paging + search for the big admin tables. Paged when ?page= is given (`{ items, total, page, size }`).
const paging = (req) => {
  const size = Math.min(100, Math.max(5, parseInt(req.query.size) || 20));
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const q = String(req.query.q || "").trim().slice(0, 80);
  return { paged: req.query.page !== undefined, page, size, offset: (page - 1) * size, like: q ? `%${q.replace(/[\\%_]/g, "\\r.use(requireAuth, requireAdmin);")}%` : null };
};
async function listPaged(req, res, { from, search, order, cols, map }) {
  const p = paging(req);
  const cols_ = search.map((c) => `${c} LIKE ?`).join(" OR ");
  const where = p.like ? `WHERE ${cols_}` : "";
  const args = p.like ? search.map(() => p.like) : [];
  if (!p.paged) { const [rows] = await pool.query(`SELECT ${cols} FROM ${from} ${where} ORDER BY ${order} LIMIT 2000`, args); return res.json(rows.map(map)); }
  const [[{ n }]] = await pool.query(`SELECT COUNT(*) n FROM ${from} ${where}`, args);
  const [rows] = await pool.query(`SELECT ${cols} FROM ${from} ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, [...args, p.size, p.offset]);
  res.json({ items: rows.map(map), total: n, page: p.page, size: p.size });
}

// ---------------- Image uploads ----------------
export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
const IMAGE_TYPES = [
  ["jpg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["png", (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ["gif", (b) => b.subarray(0, 4).toString("latin1") === "GIF8"],
  ["webp", (b) => b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP"],
];
r.post("/upload", express.raw({ type: () => true, limit: "8mb" }), async (req, res) => {
  const buf = req.body;
  if (!Buffer.isBuffer(buf) || buf.length < 12) return res.status(400).json({ error: "Choose an image file to upload." });
  const ext = IMAGE_TYPES.find(([, test]) => test(buf))?.[0];
  if (!ext) return res.status(400).json({ error: "Only JPG, PNG, GIF or WebP images are allowed." });
  await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}.${ext}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, name), buf);
  res.status(201).json({ url: `/uploads/${name}` });
});

const j = (v) => JSON.stringify(v);
const slug = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------------- Overview ----------------
r.get("/stats", async (_req, res) => {
  const one = async (sql) => (await pool.query(sql))[0][0];
  const users = await one("SELECT COUNT(*) n, SUM(role='admin') admins, SUM(active=0) disabled FROM users");
  const bookings = await one("SELECT COUNT(*) n, COALESCE(SUM(total_paid),0) revenue, COALESCE(SUM(total_value),0) value FROM bookings");
  const custom = await one("SELECT COUNT(*) n, SUM(status='Under Review') pending FROM custom_requests");
  const pk = await one("SELECT COUNT(*) n FROM packages");
  const ds = await one("SELECT COUNT(*) n FROM destinations");
  const [byStatus] = await pool.query("SELECT status, COUNT(*) n FROM bookings GROUP BY status ORDER BY n DESC");
  const [top] = await pool.query("SELECT pkg_id, MAX(title) title, COUNT(*) bookings, SUM(total_paid) revenue FROM bookings GROUP BY pkg_id ORDER BY bookings DESC, revenue DESC LIMIT 5");
  const [recent] = await pool.query(
    "SELECT b.booking_id, b.title, b.total_paid, b.status, b.booked_on, u.full_name FROM bookings b JOIN users u ON u.id=b.user_id ORDER BY b.created_at DESC LIMIT 6"
  );
  const [newUsers] = await pool.query("SELECT id, full_name, email, created_at FROM users ORDER BY created_at DESC LIMIT 5");
  res.json({
    users: { total: users.n, admins: Number(users.admins || 0), disabled: Number(users.disabled || 0) },
    bookings: { total: bookings.n, revenue: Number(bookings.revenue), value: Number(bookings.value) },
    custom: { total: custom.n, pending: Number(custom.pending || 0) },
    packages: pk.n, destinations: ds.n, byStatus, top, recent, newUsers,
  });
});

// ---------------- Users ----------------
r.get("/users", (req, res) => listPaged(req, res, {
  from: "users u", search: ["u.full_name", "u.email", "u.phone", "u.city"], order: "u.created_at DESC, u.id DESC",
  cols: "u.id, u.full_name, u.email, u.phone, u.city, u.role, u.active, u.smart_miles, u.created_at, (SELECT COUNT(*) FROM bookings b WHERE b.user_id=u.id) bookings",
  map: (u) => ({ id: u.id, fullName: u.full_name, email: u.email, phone: u.phone, city: u.city, role: u.role, active: !!u.active, smartMiles: u.smart_miles, createdAt: u.created_at, bookings: u.bookings }),
}));

r.post("/users", async (req, res) => {
  const { fullName, email, password, role = "user", phone = "" } = req.body || {};
  if (!fullName?.trim() || !/^\S+@\S+\.\S+$/.test(email || "") || (password || "").length < 6) return res.status(400).json({ error: "Name, valid email and a password of 6+ characters are required." });
  const [ex] = await pool.query("SELECT id FROM users WHERE email=?", [email.toLowerCase()]);
  if (ex.length) return res.status(409).json({ error: "Email already in use." });
  const [ins] = await pool.query("INSERT INTO users (full_name,email,password_hash,phone,role) VALUES (?,?,?,?,?)",
    [fullName.trim(), email.toLowerCase(), await bcrypt.hash(password, 10), phone, role === "admin" ? "admin" : "user"]);
  res.status(201).json({ id: ins.insertId });
});

r.put("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { fullName, email, phone, city, role, active, smartMiles, password } = req.body || {};
  if (id === req.userId && (role === "user" || active === false)) return res.status(400).json({ error: "You can't demote or disable your own account." });
  const [[u]] = await pool.query("SELECT id FROM users WHERE id=?", [id]);
  if (!u) return res.status(404).json({ error: "User not found" });
  try {
    await pool.query(
      "UPDATE users SET full_name=COALESCE(?,full_name), email=COALESCE(?,email), phone=COALESCE(?,phone), city=COALESCE(?,city), role=COALESCE(?,role), active=COALESCE(?,active), smart_miles=COALESCE(?,smart_miles) WHERE id=?",
      [fullName ?? null, email ? email.toLowerCase() : null, phone ?? null, city ?? null, role === "admin" || role === "user" ? role : null, active === undefined ? null : active ? 1 : 0, smartMiles ?? null, id]
    );
    dropAdminCache(id);
    if (password) {
      if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });
      await pool.query("UPDATE users SET password_hash=? WHERE id=?", [await bcrypt.hash(password, 10), id]);
    }
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Email already in use." });
    throw e;
  }
  res.json({ ok: true });
});

r.delete("/users/:id", async (req, res) => {
  if (Number(req.params.id) === req.userId) return res.status(400).json({ error: "You can't delete your own account." });
  await pool.query("DELETE FROM users WHERE id=?", [req.params.id]);
  dropAdminCache(Number(req.params.id));
  res.json({ ok: true });
});

// ---------------- Packages ----------------
function normalizePackage(input, existing = {}) {
  const p = { ...existing, ...input };
  const num = (v, d = 0) => (v === "" || v === undefined || v === null || Number.isNaN(Number(v)) ? d : Number(v));
  const arr = (v) => (Array.isArray(v) ? v : String(v || "").split("\n").map((x) => x.trim()).filter(Boolean));
  p.title = String(p.title || "").trim();
  p.price = num(p.price);
  p.oldPrice = num(p.oldPrice, p.price);
  p.days = num(p.days, 1);
  p.nights = num(p.nights, Math.max(p.days - 1, 0));
  p.durationLabel = `${p.days} Day${p.days > 1 ? "s" : ""} / ${p.nights} Night${p.nights === 1 ? "" : "s"}`;
  p.rating = num(p.rating, 4.5);
  p.reviewCount = num(p.reviewCount, 0);
  p.hotelStars = num(p.hotelStars, 3);
  p.featured = !!p.featured;
  p.trending = !!p.trending;
  p.availableDates = arr(p.availableDates);
  p.placesCovered = arr(p.placesCovered);
  p.highlights = arr(p.highlights);
  p.inclusions = arr(p.inclusions);
  p.exclusions = arr(p.exclusions);
  p.images = arr(p.images);
  if (p.oldPrice > p.price && !p.discount) p.discount = `${Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)}% OFF`;
  p.discount = p.discount || "";
  p.hotels = p.hotels || {
    standard: { name: "Standard Hotel (3★)", delta: 0, room: "Deluxe Room", meals: "Breakfast" },
    premium: { name: "Premium Hotel (4★)", delta: 6000, room: "Executive Room", meals: "Breakfast & Dinner" },
    luxury: { name: "Luxury Hotel (5★)", delta: 15000, room: "Suite", meals: "All Meals Included" },
  };
  p.transport = p.transport || "Private AC vehicle for all transfers and sightseeing.";
  p.itinerary = Array.isArray(p.itinerary) ? p.itinerary : [];
  p.reviews = Array.isArray(p.reviews) ? p.reviews : [];
  return p;
}

async function savePackage(p, isNew) {
  const cols = [p.title, p.destinationId || null, p.scope, p.zone || null, p.category || null, p.price, p.featured ? 1 : 0, p.trending ? 1 : 0, j(p)];
  if (isNew) {
    await pool.query("INSERT INTO packages (id,title,destination_id,scope,zone,category,price,featured,trending,data) VALUES (?,?,?,?,?,?,?,?,?,?)", [p.id, ...cols]);
  } else {
    await pool.query("UPDATE packages SET title=?,destination_id=?,scope=?,zone=?,category=?,price=?,featured=?,trending=?,data=? WHERE id=?", [...cols, p.id]);
  }
}

r.get("/packages", async (_req, res) => {
  const [rows] = await pool.query("SELECT data FROM packages ORDER BY title");
  res.json(rows.map((x) => x.data));
});

r.post("/packages", async (req, res) => {
  const p = normalizePackage(req.body || {});
  if (!p.title || !p.price || !["Domestic", "International"].includes(p.scope)) return res.status(400).json({ error: "Title, price and scope (Domestic/International) are required." });
  p.id = slug(p.id || p.title);
  const [ex] = await pool.query("SELECT id FROM packages WHERE id=?", [p.id]);
  if (ex.length) return res.status(409).json({ error: `A package with id "${p.id}" already exists.` });
  if (!p.images.length) return res.status(400).json({ error: "Add at least one image URL." });
  if (!p.availableDates.length) return res.status(400).json({ error: "Add at least one departure date." });
  await savePackage(p, true);
  res.status(201).json(p);
});

r.put("/packages/:id", async (req, res) => {
  const [[row]] = await pool.query("SELECT data FROM packages WHERE id=?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Package not found" });
  const p = normalizePackage(req.body || {}, row.data);
  p.id = req.params.id;
  if (!p.title || !p.price || !p.images.length || !p.availableDates.length) return res.status(400).json({ error: "Title, price, an image and a departure date are required." });
  await savePackage(p, false);
  res.json(p);
});

r.delete("/packages/:id", async (req, res) => {
  await pool.query("DELETE FROM wishlist WHERE package_id=?", [req.params.id]);
  await pool.query("DELETE FROM packages WHERE id=?", [req.params.id]);
  res.json({ ok: true });
});

// ---------------- Destinations ----------------
function normalizeDestination(input, existing = {}) {
  const d = { ...existing, ...input };
  const arr = (v) => (Array.isArray(v) ? v : String(v || "").split("\n").map((x) => x.trim()).filter(Boolean));
  d.cities = arr(d.cities);
  d.highlights = arr(d.highlights);
  d.popular = !!d.popular;
  if (!d.addedAt) d.addedAt = Date.now(); // newest popular destinations take the home-page slots
  return d;
}

r.get("/destinations", async (_req, res) => {
  const [rows] = await pool.query("SELECT data FROM destinations ORDER BY name");
  res.json(rows.map((x) => x.data));
});

r.post("/destinations", async (req, res) => {
  const d = normalizeDestination(req.body || {});
  if (!d.name?.trim() || !["Domestic", "International"].includes(d.scope) || !d.zone || !d.country || !d.state) return res.status(400).json({ error: "Name, scope, zone, country and state are required." });
  d.id = slug(d.id || d.name);
  const [ex] = await pool.query("SELECT id FROM destinations WHERE id=?", [d.id]);
  if (ex.length) return res.status(409).json({ error: `A destination with id "${d.id}" already exists.` });
  await pool.query("INSERT INTO destinations (id,name,scope,zone,popular,data) VALUES (?,?,?,?,?,?)", [d.id, d.name, d.scope, d.zone, d.popular ? 1 : 0, j(d)]);
  res.status(201).json(d);
});

r.put("/destinations/:id", async (req, res) => {
  const [[row]] = await pool.query("SELECT data FROM destinations WHERE id=?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Destination not found" });
  const d = normalizeDestination(req.body || {}, row.data);
  d.id = req.params.id;
  await pool.query("UPDATE destinations SET name=?,scope=?,zone=?,popular=?,data=? WHERE id=?", [d.name, d.scope, d.zone, d.popular ? 1 : 0, j(d), d.id]);
  res.json(d);
});

r.delete("/destinations/:id", async (req, res) => {
  await pool.query("DELETE FROM destinations WHERE id=?", [req.params.id]);
  res.json({ ok: true });
});

// ---------------- Bookings & payments ----------------
r.get("/bookings", (req, res) => listPaged(req, res, {
  from: "bookings b JOIN users u ON u.id=b.user_id", search: ["b.booking_id", "b.title", "u.full_name", "u.email", "b.status"], order: "b.created_at DESC, b.booking_id DESC",
  cols: "b.*, u.full_name, u.email",
  map: (b) => ({
    bookingId: b.booking_id, pkgId: b.pkg_id, title: b.title, destination: b.destination, travelDate: b.travel_date, duration: b.duration,
    adults: b.adults, children: b.children, tier: b.tier, totalValue: b.total_value, totalPaid: b.total_paid, status: b.status, type: b.type,
    paymentMethod: b.payment_method, bookedOn: b.booked_on, customer: b.full_name, email: b.email,
  }),
}));

r.put("/bookings/:id", async (req, res) => {
  const { status, type } = req.body || {};
  await pool.query("UPDATE bookings SET status=COALESCE(?,status), type=COALESCE(?,type) WHERE booking_id=?", [status || null, type === "upcoming" || type === "history" ? type : null, req.params.id]);
  res.json({ ok: true });
});

r.delete("/bookings/:id", async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("DELETE FROM payments WHERE booking_id=?", [req.params.id]);
    await conn.query("DELETE FROM bookings WHERE booking_id=?", [req.params.id]);
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  res.json({ ok: true });
});

r.get("/payments", (req, res) => listPaged(req, res, {
  from: "payments p JOIN users u ON u.id=p.user_id", search: ["p.txn_id", "p.booking_id", "u.full_name", "p.status"], order: "p.created_at DESC, p.txn_id DESC",
  cols: "p.*, u.full_name",
  map: (p) => ({ txnId: p.txn_id, bookingId: p.booking_id, customer: p.full_name, method: p.method, amount: p.amount, status: p.status, date: p.paid_on }),
}));

// ---------------- Custom trip requests ----------------
r.get("/custom-requests", (req, res) => listPaged(req, res, {
  from: "custom_requests c JOIN users u ON u.id=c.user_id", search: ["c.request_id", "c.destination", "u.full_name", "c.status"], order: "c.created_at DESC, c.request_id DESC",
  cols: "c.*, u.full_name, u.email",
  map: (c) => ({
    requestId: c.request_id, customer: c.full_name, email: c.email, destination: c.destination, startDate: c.start_date, nights: c.nights, adults: c.adults,
    children: c.children, hotelPref: c.hotel_pref, transportPref: c.transport_pref, activities: c.activities || [], notes: c.notes,
    estimatedCost: c.estimated_cost, status: c.status, advisor: c.advisor, submittedOn: c.submitted_on,
    contactName: c.contact_name, contactPhone: c.contact_phone, contactEmail: c.contact_email, departCity: c.depart_city, occasion: c.occasion,
  }),
}));

r.put("/custom-requests/:id", async (req, res) => {
  const { status, advisor, estimatedCost } = req.body || {};
  await pool.query("UPDATE custom_requests SET status=COALESCE(?,status), advisor=COALESCE(?,advisor), estimated_cost=COALESCE(?,estimated_cost) WHERE request_id=?",
    [status || null, advisor ?? null, estimatedCost === undefined || estimatedCost === "" ? null : Number(estimatedCost), req.params.id]);
  res.json({ ok: true });
});

r.delete("/custom-requests/:id", async (req, res) => {
  await pool.query("DELETE FROM custom_requests WHERE request_id=?", [req.params.id]);
  res.json({ ok: true });
});

// ---------------- Promo codes ----------------
r.get("/promos", async (_req, res) => {
  const [rows] = await pool.query("SELECT * FROM promo_codes ORDER BY code");
  res.json(rows.map((p) => ({ code: p.code, label: p.label, type: p.type, value: p.value, max: p.max_amount, active: !!p.active })));
});

r.post("/promos", async (req, res) => {
  const { code, label, type, value, max } = req.body || {};
  const c = String(code || "").toUpperCase().trim();
  if (!c || !label || !["percent", "flat"].includes(type) || !Number(value) || !Number(max)) return res.status(400).json({ error: "Code, label, type, value and max discount are required." });
  const [ex] = await pool.query("SELECT code FROM promo_codes WHERE code=?", [c]);
  if (ex.length) return res.status(409).json({ error: "Promo code already exists." });
  await pool.query("INSERT INTO promo_codes (code,label,type,value,max_amount,active) VALUES (?,?,?,?,?,?)", [c, label, type, Number(value), Number(max), req.body.active ? 1 : 0]);
  res.status(201).json({ ok: true });
});

r.put("/promos/:code", async (req, res) => {
  const { label, type, value, max } = req.body || {};
  if (!label || !["percent", "flat"].includes(type) || !Number(value) || !Number(max)) return res.status(400).json({ error: "Label, type, value and max discount are required." });
  await pool.query("UPDATE promo_codes SET label=?,type=?,value=?,max_amount=? WHERE code=?", [label, type, Number(value), Number(max), req.params.code]);
  res.json({ ok: true });
});

r.put("/promos/:code/active", async (req, res) => {
  const [x] = await pool.query("UPDATE promo_codes SET active=? WHERE code=?", [req.body?.active ? 1 : 0, req.params.code]);
  if (!x.affectedRows) return res.status(404).json({ error: "Promo not found" });
  res.json({ ok: true });
});

r.delete("/promos/:code", async (req, res) => {
  await pool.query("DELETE FROM promo_codes WHERE code=?", [req.params.code]);
  res.json({ ok: true });
});

// ---------------- Site content (home page blocks etc.) ----------------
const CONTENT_KEYS = ["heroSlides", "seasonalOffers", "testimonials", "experiences", "customDestinations", "customActivities"];

r.get("/content", async (_req, res) => {
  const [rows] = await pool.query("SELECT k,data FROM site_content");
  res.json(Object.fromEntries(rows.filter((x) => CONTENT_KEYS.includes(x.k)).map((x) => [x.k, x.data])));
});

r.put("/content/:key", async (req, res) => {
  if (!CONTENT_KEYS.includes(req.params.key)) return res.status(404).json({ error: "Unknown content block" });
  if (!Array.isArray(req.body?.data)) return res.status(400).json({ error: "Content must be a JSON array." });
  await pool.query("INSERT INTO site_content (k,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)", [req.params.key, j(req.body.data)]);
  res.json({ ok: true });
});

// ---------------- Page builder (banners + sections per page) ----------------
const adminView = async (name) => ({ ...(await loadPage(name)), defaults: PAGE_DEFAULTS[name].sections });

r.get("/pages/:page", async (req, res) => {
  if (!PAGE_NAMES.includes(req.params.page)) return res.status(404).json({ error: "Unknown page" });
  res.json(await adminView(req.params.page));
});

r.put("/pages/:page", async (req, res) => {
  const name = req.params.page;
  if (!PAGE_NAMES.includes(name)) return res.status(404).json({ error: "Unknown page" });
  const { banner, sections } = req.body || {};
  if (!banner || typeof banner !== "object" || !Array.isArray(sections)) return res.status(400).json({ error: "banner and sections are required." });
  const ids = new Set();
  for (const s of sections) {
    if (!s || !s.id || !s.type) return res.status(400).json({ error: "Every section needs an id and type." });
    if (ids.has(s.id)) return res.status(400).json({ error: `Duplicate section id "${s.id}".` });
    ids.add(s.id);
  }
  await pool.query("INSERT INTO site_content (k,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)", [`page:${name}`, j({ banner, sections })]);
  res.json(await adminView(name));
});

r.delete("/pages/:page", async (req, res) => {
  if (!PAGE_NAMES.includes(req.params.page)) return res.status(404).json({ error: "Unknown page" });
  await pool.query("DELETE FROM site_content WHERE k=?", [`page:${req.params.page}`]);
  res.json(await adminView(req.params.page));
});

export default r;
