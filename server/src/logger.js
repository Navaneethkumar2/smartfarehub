import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

// Structured (JSON-lines) logging: console + one file per day in server/logs.
// Fields: ts, level, msg, plus any metadata. Request lines carry a request id that is also returned to the
// client in the X-Request-Id header, so "I got an error" can be traced to the exact log line.
export const LOG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../logs");
const SLOW_MS = Number(process.env.SLOW_REQUEST_MS || 800);
let stream = null, streamDay = "";

function sink() {
  const day = new Date().toISOString().slice(0, 10);
  if (day !== streamDay) {
    try { fs.mkdirSync(LOG_DIR, { recursive: true }); stream?.end(); stream = fs.createWriteStream(path.join(LOG_DIR, `app-${day}.log`), { flags: "a" }); streamDay = day; } catch { stream = null; }
  }
  return stream;
}

export function log(level, msg, meta = {}) {
  const line = JSON.stringify({ ts: new Date().toISOString(), level, msg, ...meta });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
  sink()?.write(line + "\n");
}
export const logger = { info: (m, x) => log("info", m, x), warn: (m, x) => log("warn", m, x), error: (m, x) => log("error", m, x) };

export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  req.id = String(req.headers["x-request-id"] || "").slice(0, 40) || crypto.randomBytes(4).toString("hex");
  res.setHeader("X-Request-Id", req.id);
  res.on("finish", () => {
    const ms = Math.round(Number(process.hrtime.bigint() - start) / 1e6);
    const url = req.originalUrl.split("?")[0];
    if (url.startsWith("/uploads/") && res.statusCode < 400) return; // static files are noise
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 || ms > SLOW_MS ? "warn" : "info";
    log(level, ms > SLOW_MS && res.statusCode < 400 ? "slow request" : "request", { id: req.id, method: req.method, url, status: res.statusCode, ms, user: req.userId, ip: req.ip, bytes: Number(res.getHeader("content-length")) || undefined });
  });
  next();
}

// Who changed what in the admin area (every successful write).
export function audit(req, action) {
  log("info", "audit", { id: req.id, admin: req.userId, action, method: req.method, url: req.originalUrl.split("?")[0], ip: req.ip });
}
