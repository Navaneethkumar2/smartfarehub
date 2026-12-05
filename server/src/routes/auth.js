import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";
import { signToken, requireAuth } from "../auth.js";

const r = Router();
const publicUser = (u) => ({
  id: u.id, fullName: u.full_name, email: u.email, phone: u.phone, city: u.city,
  passport: u.passport, preference: u.preference, smartMiles: u.smart_miles, role: u.role,
});
export { publicUser };

r.post("/register", async (req, res) => {
  const { fullName, email, password, phone = "" } = req.body || {};
  if (!fullName?.trim() || !email?.trim() || !password) return res.status(400).json({ error: "Name, email and password are required." });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });
  const [ex] = await pool.query("SELECT id FROM users WHERE email=?", [email.toLowerCase()]);
  if (ex.length) return res.status(409).json({ error: "An account with this email already exists." });
  const hash = await bcrypt.hash(password, 10);
  const [ins] = await pool.query("INSERT INTO users (full_name,email,password_hash,phone) VALUES (?,?,?,?)", [fullName.trim(), email.toLowerCase(), hash, phone]);
  const [[u]] = await pool.query("SELECT * FROM users WHERE id=?", [ins.insertId]);
  res.status(201).json({ token: signToken(u), user: publicUser(u) });
});

r.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const [[u]] = await pool.query("SELECT * FROM users WHERE email=?", [String(email || "").toLowerCase()]);
  if (!u || !(await bcrypt.compare(password || "", u.password_hash))) return res.status(401).json({ error: "Invalid email or password." });
  if (!u.active) return res.status(403).json({ error: "This account has been disabled. Contact support." });
  res.json({ token: signToken(u), user: publicUser(u) });
});

r.get("/me", requireAuth, async (req, res) => {
  const [[u]] = await pool.query("SELECT * FROM users WHERE id=?", [req.userId]);
  if (!u || !u.active) return res.status(401).json({ error: "Account not available." });
  res.json({ user: publicUser(u) });
});

r.put("/me", requireAuth, async (req, res) => {
  const { fullName, email, phone, city, passport, preference } = req.body || {};
  if (!fullName?.trim() || !/^\S+@\S+\.\S+$/.test(email || "")) return res.status(400).json({ error: "Valid name and email are required." });
  try {
    await pool.query("UPDATE users SET full_name=?,email=?,phone=?,city=?,passport=?,preference=? WHERE id=?",
      [fullName.trim(), email.toLowerCase(), phone || "", city || "", passport || "", preference || "", req.userId]);
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "That email is already in use." });
    throw e;
  }
  const [[u]] = await pool.query("SELECT * FROM users WHERE id=?", [req.userId]);
  res.json({ user: publicUser(u) });
});

export default r;
