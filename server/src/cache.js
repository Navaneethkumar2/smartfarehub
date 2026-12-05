import crypto from "node:crypto";

// In-memory response cache for read-mostly data. One rebuild at a time (concurrent requests share it),
// dropped whenever an admin saves something, with a TTL as a safety net (e.g. after running the seed script).
export function createCache(ttlMs = 60_000) {
  let entry = null, building = null;
  return {
    async get(build) {
      if (entry && entry.exp > Date.now()) return entry;
      building ||= (async () => {
        try {
          const body = JSON.stringify(await build());
          entry = { body, etag: `"${crypto.createHash("sha1").update(body).digest("base64url").slice(0, 22)}"`, exp: Date.now() + ttlMs };
          return entry;
        } finally { building = null; }
      })();
      return building;
    },
    clear() { entry = null; },
  };
}
export const catalogCache = createCache(Number(process.env.CATALOG_CACHE_MS || 60_000));
