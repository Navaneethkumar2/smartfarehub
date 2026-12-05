import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dbConfig, DB_NAME } from "./db.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(dir, "schema.sql"), "utf8");

const conn = await mysql.createConnection({ ...dbConfig, multipleStatements: true });
await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
await conn.query(`USE \`${DB_NAME}\``);
await conn.query(sql);
// migrate databases created before roles existed
const [cols] = await conn.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='users'", [DB_NAME]);
const names = cols.map((c) => c.COLUMN_NAME);
if (!names.includes("role")) await conn.query("ALTER TABLE users ADD COLUMN role ENUM('user','admin') NOT NULL DEFAULT 'user'");
if (!names.includes("active")) await conn.query("ALTER TABLE users ADD COLUMN active TINYINT(1) NOT NULL DEFAULT 1");
const [pc] = await conn.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='promo_codes'", [DB_NAME]);
if (!pc.some((c) => c.COLUMN_NAME === "active")) await conn.query("ALTER TABLE promo_codes ADD COLUMN active TINYINT(1) NOT NULL DEFAULT 1");
const [cr] = await conn.query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='custom_requests'", [DB_NAME]);
for (const [col, def] of [["contact_name", "VARCHAR(160)"], ["contact_phone", "VARCHAR(40)"], ["contact_email", "VARCHAR(160)"], ["depart_city", "VARCHAR(80)"], ["occasion", "VARCHAR(80)"]]) {
  if (!cr.some((c) => c.COLUMN_NAME === col)) await conn.query(`ALTER TABLE custom_requests ADD COLUMN ${col} ${def}`);
}
// indexes for the queries the site and admin run constantly (idempotent)
const INDEXES = [
  ["bookings", "idx_bookings_user", "user_id, created_at"], ["bookings", "idx_bookings_created", "created_at"], ["bookings", "idx_bookings_pkg", "pkg_id"],
  ["payments", "idx_payments_user", "user_id, created_at"], ["payments", "idx_payments_booking", "booking_id"],
  ["custom_requests", "idx_custom_user", "user_id, created_at"], ["custom_requests", "idx_custom_created", "created_at"],
  ["packages", "idx_packages_filter", "scope, zone, category"], ["packages", "idx_packages_dest", "destination_id"],
  ["destinations", "idx_destinations_filter", "scope, zone, popular"],
  ["users", "idx_users_created", "created_at"], ["wishlist", "idx_wishlist_pkg", "package_id"],
];
for (const [table, name, cols] of INDEXES) {
  const [[ex]] = await conn.query("SELECT COUNT(*) n FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND INDEX_NAME=?", [DB_NAME, table, name]);
  if (!ex.n) await conn.query(`CREATE INDEX ${name} ON ${table} (${cols})`);
}
console.log(`✔ Database "${DB_NAME}" and tables are ready.`);
await conn.end();
