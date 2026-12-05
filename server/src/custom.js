import { pool } from "./db.js";
import { computeCustomBreakdown } from "./helpers.js";

import { pageLists } from "./pages.js";

export async function customBreakdown(body) {
  const { destId, nights = 5, adults = 2, children = 0, hotelPref = "4★ Premium Resort", transportPref = "Private AC Sedan / Compact SUV", mealPerNight = 750, includeFlights = false, activityIds = [] } = body || {};
  const [[dRow]] = await pool.query("SELECT data FROM site_content WHERE k='customDestinations'");
  const [[aRow]] = await pool.query("SELECT data FROM site_content WHERE k='customActivities'");
  if (!dRow?.data?.length) throw Object.assign(new Error("No custom-trip destinations are configured."), { status: 503 });
  const dest = dRow.data.find((d) => d.id === destId) || dRow.data[0];
  const acts = (aRow?.data || []).filter((a) => activityIds.includes(a.id));
  const lists = await pageLists("customize");
  const hotelMult = Number((lists.hotels || []).find((h) => h.name === hotelPref)?.mult ?? 1.35);
  const transportPerDay = Number((lists.transports || []).find((t) => t.name === transportPref)?.cost ?? 2200);
  const n = Number(nights), A = Math.max(1, Number(adults)), C = Math.max(0, Number(children));
  const b = computeCustomBreakdown({
    dest, nights: n, adults: A, children: C, hotelMult,
    mealPerNight: Number(mealPerNight) || 0, transportPerDay, includeFlights: !!includeFlights, activities: acts,
  });
  return { b, dest, acts, n, A, C };
}

