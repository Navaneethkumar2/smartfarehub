import jwt from "jsonwebtoken";
import "dotenv/config";

const SECRET = process.env.JWT_SECRET || "dev-secret";
if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || process.env.JWT_SECRET === "dev-secret")) {
  console.error("FATAL: set a strong JWT_SECRET before running in production."); process.exit(1);
}
export const signToken = (user) => jwt.sign({ id: user.id }, SECRET, { expiresIn: "7d" });

export function requireAuth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Please log in to continue." });
  try {
    req.userId = jwt.verify(token, SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: "Session expired. Please log in again." });
  }
}

import { pool } from "./db.js";
// Admin role lookups are cached for a few seconds so a busy admin session doesn't hit the database on every call.
const adminSeen = new Map();
export const dropAdminCache = (id) => adminSeen.delete(id);
export async function requireAdmin(req, res, next) {
  const hit = adminSeen.get(req.userId);
  if (hit && hit > Date.now()) return next();
  const [[u]] = await pool.query("SELECT role, active FROM users WHERE id=?", [req.userId]);
  if (!u || !u.active || u.role !== "admin") { adminSeen.delete(req.userId); return res.status(403).json({ error: "Admin access required." }); }
  adminSeen.set(req.userId, Date.now() + 10_000);
  next();
}
