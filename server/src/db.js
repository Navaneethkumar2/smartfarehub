import mysql from "mysql2/promise";
import "dotenv/config";

export const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  allowPublicKeyRetrieval: true,
};
export const DB_NAME = process.env.DB_NAME || "smartfarehub";

export const pool = mysql.createPool({
  ...dbConfig,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 20),
  queueLimit: 200, // beyond this many waiting requests, fail fast instead of piling up
  enableKeepAlive: true,
  connectTimeout: 10_000,
  // return JSON columns already parsed
  jsonStrings: false,
});
