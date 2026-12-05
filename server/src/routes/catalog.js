import { Router } from "express";
import { pool } from "../db.js";
import { customBreakdown } from "../custom.js";
import { loadAllPages } from "../pages.js";
import { catalogCache } from "../cache.js";

const r = Router();

async function buildHome() {
  const [[content], [pk], [ds], [promos], pages] = await Promise.all([
    pool.query("SELECT k,data FROM site_content"),
    pool.query("SELECT data FROM packages"),
    pool.query("SELECT data FROM destinations"),
    pool.query("SELECT * FROM promo_codes WHERE active=1 ORDER BY code"),
    loadAllPages(),
  ]);
  const c = Object.fromEntries(content.map((x) => [x.k, x.data]));
  return { ...c, promos: promos.map((p) => ({ code: p.code, label: p.label, type: p.type, value: p.value, max: p.max_amount })), packages: pk.map((x) => x.data), destinations: ds.map((x) => x.data), pages };
}

// Everything the site needs on first load. Cached in memory (rebuilt after any admin save) and served with an
// ETag, so repeat visits cost a 304 with no body.
r.get("/home", async (req, res) => {
  const e = await catalogCache.get(buildHome);
  res.set({ ETag: e.etag, "Cache-Control": "no-cache" });
  if (req.headers["if-none-match"] === e.etag) return res.status(304).end();
  res.type("json").send(e.body);
});

r.get("/packages", async (_req, res) => {
  const [rows] = await pool.query("SELECT data FROM packages");
  res.json(rows.map((x) => x.data));
});

r.get("/packages/:id", async (req, res) => {
  const [[row]] = await pool.query("SELECT data FROM packages WHERE id=?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Package not found" });
  res.json(row.data);
});

r.get("/destinations", async (_req, res) => {
  const [rows] = await pool.query("SELECT data FROM destinations");
  res.json(rows.map((x) => x.data));
});

r.get("/custom-options", async (_req, res) => {
  const [rows] = await pool.query("SELECT k,data FROM site_content WHERE k IN ('customDestinations','customActivities')");
  res.json(Object.fromEntries(rows.map((x) => [x.k, x.data])));
});

r.get("/promo/:code", async (req, res) => {
  const [[p]] = await pool.query("SELECT * FROM promo_codes WHERE code=? AND active=1", [req.params.code.toUpperCase()]);
  if (!p) return res.status(404).json({ error: "Invalid or inactive promo code" });
  res.json({ code: p.code, label: p.label, type: p.type, value: p.value, max: p.max_amount });
});

r.post("/custom-quote", async (req, res) => res.json((await customBreakdown(req.body)).b));

export default r;
