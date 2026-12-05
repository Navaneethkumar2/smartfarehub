import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import userRoutes from "./routes/user.js";
import adminRoutes, { UPLOAD_DIR } from "./routes/admin.js";
import { pool } from "./db.js";
import { logger, requestLogger } from "./logger.js";

const app = express();
app.set("trust proxy", Number(process.env.TRUST_PROXY || 0)); // set to 1 behind nginx / a load balancer so rate limits see real client IPs
app.disable("x-powered-by");
app.use(requestLogger);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression({ threshold: 1024 }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", exposedHeaders: ["X-Request-Id"] }));
app.use(express.json({ limit: "1mb" }));

const limiter = (windowMs, limit, message, extra = {}) => rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { error: message }, ...extra });
app.use("/api", limiter(60_000, Number(process.env.RATE_LIMIT_PER_MIN || 1200), "Too many requests. Please slow down and try again shortly."));
app.use("/api/auth/login", limiter(15 * 60_000, 30, "Too many failed login attempts. Try again in a few minutes.", { skipSuccessfulRequests: true }));
app.use("/api/auth/register", limiter(60 * 60_000, 20, "Too many sign-ups from this network. Try again later."));

app.get("/api/health", async (_req, res) => {
  const t = Date.now();
  await pool.query("SELECT 1");
  res.json({ ok: true, db_ms: Date.now() - t, uptime_s: Math.round(process.uptime()) });
});
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d", immutable: true, setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff") }));
app.use("/api/auth", authRoutes);
app.use("/api/catalog", catalogRoutes);
app.use("/api/me", userRoutes);
app.use("/api/admin", adminRoutes);

// Production: serve the built client (hashed assets are cached for a year) so one process runs the whole site.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(dist)) {
  app.use(express.static(dist, { index: false, maxAge: "1y", immutable: true }));
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => res.set("Cache-Control", "no-cache").sendFile(path.join(dist, "index.html")));
}

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));
app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, _next) => {
  if (err.type === "entity.too.large") return res.status(413).json({ error: "That upload is too large." });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request body." });
  const status = err.status && err.status < 500 ? err.status : err.status === 503 ? 503 : 500;
  logger.error("unhandled error", { id: req.id, method: req.method, url: req.originalUrl.split("?")[0], user: req.userId, code: err.code, message: err.message, stack: err.stack?.split("\n").slice(0, 6).join(" | ") });
  res.status(status).json({ error: status === 503 ? err.message : "Something went wrong on the server.", requestId: req.id });
});

const port = process.env.PORT || 5000;
const server = app.listen(port, () => logger.info("SmartFareHub API started", { port, env: process.env.NODE_ENV || "development" }));

// finish in-flight requests and close the DB pool on deploy / restart
const shutdown = (sig) => {
  logger.info("shutting down", { sig });
  server.close(async () => { await pool.end().catch(() => {}); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (e) => logger.error("unhandledRejection", { message: String(e?.message || e), stack: e?.stack?.split("\n").slice(0, 6).join(" | ") }));
