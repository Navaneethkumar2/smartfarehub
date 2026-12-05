import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../auth.js";
import { customBreakdown } from "../custom.js";
import { today, rid, TIER_LABEL, METHOD_LABEL, computeBookingTotals, computeCustomBreakdown } from "../helpers.js";

const r = Router();
r.use(requireAuth);

// ---------- Wishlist ----------
r.get("/wishlist", async (req, res) => {
  const [rows] = await pool.query("SELECT package_id FROM wishlist WHERE user_id=? ORDER BY created_at", [req.userId]);
  res.json(rows.map((x) => x.package_id));
});
r.post("/wishlist/:pkgId", async (req, res) => {
  const [[p]] = await pool.query("SELECT id FROM packages WHERE id=?", [req.params.pkgId]);
  if (!p) return res.status(404).json({ error: "Package not found" });
  await pool.query("INSERT IGNORE INTO wishlist (user_id,package_id) VALUES (?,?)", [req.userId, p.id]);
  res.status(201).json({ ok: true });
});
r.delete("/wishlist/:pkgId", async (req, res) => {
  await pool.query("DELETE FROM wishlist WHERE user_id=? AND package_id=?", [req.userId, req.params.pkgId]);
  res.json({ ok: true });
});

// ---------- Dashboard ----------
const mapBooking = (b) => ({
  bookingId: b.booking_id, pkgId: b.pkg_id, title: b.title, destination: b.destination, travelDate: b.travel_date,
  duration: b.duration, adults: b.adults, children: b.children, tier: b.tier, totalPaid: b.total_paid,
  status: b.status, type: b.type, paymentMethod: b.payment_method, bookedOn: b.booked_on, image: b.image,
});
const mapCustom = (c) => ({
  requestId: c.request_id, destination: c.destination, startDate: c.start_date, nights: c.nights, adults: c.adults,
  children: c.children, hotelPref: c.hotel_pref, transportPref: c.transport_pref, activities: c.activities || [],
  estimatedCost: c.estimated_cost, status: c.status, advisor: c.advisor, submittedOn: c.submitted_on,
});
const mapPayment = (p) => ({ txnId: p.txn_id, date: p.paid_on, bookingId: p.booking_id, method: p.method, amount: p.amount, status: p.status });

r.get("/dashboard", async (req, res) => {
  const [b] = await pool.query("SELECT * FROM bookings WHERE user_id=? ORDER BY created_at DESC, booking_id DESC", [req.userId]);
  const [c] = await pool.query("SELECT * FROM custom_requests WHERE user_id=? ORDER BY created_at DESC", [req.userId]);
  const [p] = await pool.query("SELECT * FROM payments WHERE user_id=? ORDER BY created_at DESC", [req.userId]);
  res.json({ bookings: b.map(mapBooking), customRequests: c.map(mapCustom), payments: p.map(mapPayment) });
});

// ---------- Bookings ----------
r.post("/bookings", async (req, res) => {
  const { pkgId, tier = "standard", travelDate, adults = 2, children = 0, insurance = true, promoCode, paySchedule = "full", payMethod = "upi", travellers = [] } = req.body || {};
  const [[row]] = await pool.query("SELECT data FROM packages WHERE id=?", [pkgId]);
  if (!row) return res.status(404).json({ error: "Package not found" });
  const pkg = row.data;
  if (!TIER_LABEL[tier]) return res.status(400).json({ error: "Invalid stay tier" });
  const a = Math.min(Math.max(parseInt(adults) || 1, 1), 12);
  const c = Math.min(Math.max(parseInt(children) || 0, 0), 8);
  if (!pkg.availableDates.includes(travelDate)) return res.status(400).json({ error: "Selected departure date is not available" });

  let promo = null;
  if (promoCode) {
    const [[p]] = await pool.query("SELECT * FROM promo_codes WHERE active=1 AND code=?", [String(promoCode).toUpperCase()]);
    promo = p || null;
  }
  const t = computeBookingTotals({ pkg, tier, adults: a, children: c, insurance: !!insurance, promo, isToken: paySchedule === "token" });
  const bookingId = rid("SFH-BK-");
  const txnId = rid("TXN-");
  const method = METHOD_LABEL[payMethod] || METHOD_LABEL.upi;
  const status = t.isToken ? "20% Locked (Balance Due)" : "Confirmed";
  const on = today();
  const miles = Math.round(t.payable / 100);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `INSERT INTO bookings (booking_id,user_id,pkg_id,title,destination,travel_date,duration,adults,children,tier,total_value,total_paid,status,type,payment_method,booked_on,image,travellers)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'upcoming',?,?,?,?)`,
      [bookingId, req.userId, pkg.id, pkg.title, pkg.destinationName, travelDate, pkg.durationLabel, a, c, TIER_LABEL[tier], t.total, t.payable, status, method, on, pkg.images[0], JSON.stringify(travellers)]
    );
    await conn.query("INSERT INTO payments (txn_id,user_id,booking_id,method,amount,status,paid_on) VALUES (?,?,?,?,?,'Paid',?)", [txnId, req.userId, bookingId, method, t.payable, on]);
    await conn.query("UPDATE users SET smart_miles = smart_miles + ? WHERE id=?", [miles, req.userId]);
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  res.status(201).json({ bookingId, txnId, method, tierLabel: TIER_LABEL[tier], status, milesEarned: miles, totals: t, pkgTitle: pkg.title, duration: pkg.durationLabel, travelDate, adults: a, children: c });
});

r.post("/bookings/quote", async (req, res) => {
  const { pkgId, tier = "standard", adults = 2, children = 0, insurance = true, promoCode, paySchedule = "full" } = req.body || {};
  const [[row]] = await pool.query("SELECT data FROM packages WHERE id=?", [pkgId]);
  if (!row) return res.status(404).json({ error: "Package not found" });
  let promo = null;
  if (promoCode) {
    const [[p]] = await pool.query("SELECT * FROM promo_codes WHERE active=1 AND code=?", [String(promoCode).toUpperCase()]);
    promo = p || null;
  }
  res.json(computeBookingTotals({ pkg: row.data, tier, adults, children, insurance: !!insurance, promo, isToken: paySchedule === "token" }));
});

// ---------- Custom tour requests ----------

r.post("/custom-requests", async (req, res) => {
  const { startDate, mealText = "", notes = "", includeFlights = false, hotelPref = "4★ Premium Resort", transportPref = "Private AC Sedan / Compact SUV", departCity = "", occasion = "", contact = {} } = req.body || {};
  if (!startDate) return res.status(400).json({ error: "Start date is required" });
  const { b, dest, acts, n, A, C } = await customBreakdown(req.body);
  const requestId = rid("SFH-CUST-");
  const record = {
    requestId, destination: dest.name, startDate, nights: n, adults: A, children: C,
    hotelPref: `${hotelPref}${mealText ? ` (${mealText})` : ""}`,
    transportPref: `${transportPref}${includeFlights ? " + Flights" : ""}`,
    activities: acts.map((a) => a.name), estimatedCost: b.total, status: "Under Review",
    advisor: "Vikram Rao (Senior Trip Architect)", submittedOn: today(),
  };
  await pool.query(
    `INSERT INTO custom_requests (request_id,user_id,destination,start_date,nights,adults,children,hotel_pref,transport_pref,activities,notes,estimated_cost,status,advisor,submitted_on,contact_name,contact_phone,contact_email,depart_city,occasion)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [requestId, req.userId, record.destination, startDate, n, A, C, record.hotelPref, record.transportPref, JSON.stringify(record.activities), notes, b.total, record.status, record.advisor, record.submittedOn, String(contact.name || "").slice(0, 160), String(contact.phone || "").slice(0, 40), String(contact.email || "").slice(0, 160), String(departCity).slice(0, 80), String(occasion).slice(0, 80)]
  );
  res.status(201).json(record);
});

export default r;
