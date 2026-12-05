import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "node:url";
import { pool } from "./db.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const code = fs.readFileSync(path.join(dir, "../seed/catalog.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(code, sandbox);
const D = sandbox.window.SFH_DATA;
const j = (v) => JSON.stringify(v);

await pool.query("DELETE FROM destinations");
for (const d of D.destinations) {
  await pool.query("INSERT INTO destinations (id,name,scope,zone,popular,data) VALUES (?,?,?,?,?,?)", [d.id, d.name, d.scope, d.zone, d.popular ? 1 : 0, j(d)]);
}

await pool.query("DELETE FROM packages");
for (const p of D.packages) {
  await pool.query(
    "INSERT INTO packages (id,title,destination_id,scope,zone,category,price,featured,trending,data) VALUES (?,?,?,?,?,?,?,?,?,?)",
    [p.id, p.title, p.destinationId, p.scope, p.zone, p.category, p.price, p.featured ? 1 : 0, p.trending ? 1 : 0, j(p)]
  );
}

await pool.query("DELETE FROM site_content");
for (const k of ["heroSlides", "experiences", "seasonalOffers", "testimonials", "customDestinations", "customActivities"]) {
  await pool.query("INSERT INTO site_content (k,data) VALUES (?,?)", [k, j(D[k])]);
}

await pool.query("DELETE FROM promo_codes");
for (const p of Object.values(D.promoCodes)) {
  await pool.query("INSERT INTO promo_codes (code,label,type,value,max_amount) VALUES (?,?,?,?,?)", [p.code, p.label, p.type, p.value, p.max]);
}

// ---- Demo account (with the sample trips from the original static site) ----
const s = D.defaultUserState;
const email = "demo@smartfarehub.com";
await pool.query("DELETE FROM users WHERE email=?", [email]);
const hash = await bcrypt.hash("Demo@123", 10);
const [r] = await pool.query(
  "INSERT INTO users (full_name,email,password_hash,phone,city,passport,preference,smart_miles) VALUES (?,?,?,?,?,?,?,?)",
  [s.profile.fullName, email, hash, s.profile.phone, s.profile.city, s.profile.passport, s.profile.preference, s.profile.smartMiles]
);
const uid = r.insertId;
for (const b of s.bookings) {
  await pool.query(
    `INSERT INTO bookings (booking_id,user_id,pkg_id,title,destination,travel_date,duration,adults,children,tier,total_value,total_paid,status,type,payment_method,booked_on,image)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [b.bookingId, uid, b.pkgId, b.title, b.destination, b.travelDate, b.duration, b.adults, b.children, b.tier, b.totalPaid, b.totalPaid, b.status, b.type, b.paymentMethod, b.bookedOn, b.image]
  );
}
for (const c of s.customRequests) {
  await pool.query(
    `INSERT INTO custom_requests (request_id,user_id,destination,start_date,nights,adults,children,hotel_pref,transport_pref,activities,estimated_cost,status,advisor,submitted_on)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [c.requestId, uid, c.destination, c.startDate, c.nights, c.adults, c.children, c.hotelPref, c.transportPref, j(c.activities), c.estimatedCost, c.status, c.advisor, c.submittedOn]
  );
}
for (const p of s.payments) {
  await pool.query("INSERT INTO payments (txn_id,user_id,booking_id,method,amount,status,paid_on) VALUES (?,?,?,?,?,?,?)", [p.txnId, uid, p.bookingId, p.method, p.amount, p.status, p.date]);
}
for (const id of s.wishlist) await pool.query("INSERT INTO wishlist (user_id,package_id) VALUES (?,?)", [uid, id]);

// ---- Admin account ----
const adminEmail = "admin@smartfarehub.com";
await pool.query("DELETE FROM users WHERE email=?", [adminEmail]);
await pool.query("INSERT INTO users (full_name,email,password_hash,role) VALUES (?,?,?,'admin')", ["SmartFareHub Admin", adminEmail, await bcrypt.hash("Admin@123", 10)]);

console.log(`✔ Seeded ${D.destinations.length} destinations, ${D.packages.length} packages, promo codes and demo user (${email} / Demo@123) and admin (admin@smartfarehub.com / Admin@123).`);
await pool.end();
