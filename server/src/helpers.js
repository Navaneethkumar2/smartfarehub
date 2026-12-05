import crypto from "node:crypto";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function today() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
// Reference ids such as SFH-BK-48213907. 8 random digits (90M values) instead of the old 5 digits (90k), which
// would start colliding after a few hundred bookings; callers still retry on a duplicate key.
export const rid = (prefix) => prefix + (10_000_000 + crypto.randomInt(0, 90_000_000));
export const TIER_LABEL = { standard: "Standard 3★", premium: "Premium 4★", luxury: "Luxury 5★" };
export const METHOD_LABEL = { upi: "UPI Instant Pay", card: "Credit/Debit Card", netbanking: "Net Banking", emi: "Zero-Cost EMI" };

export function computeBookingTotals({ pkg, tier, adults, children, insurance, promo, isToken }) {
  const guestWeight = adults + children * 0.65;
  const base = Math.round(pkg.price * guestWeight);
  const tierDelta = Math.round((pkg.hotels?.[tier]?.delta || 0) * guestWeight);
  const ins = insurance ? 699 * (adults + children) : 0;
  let disc = 0;
  if (promo) {
    disc = promo.type === "percent" ? Math.round(((base + tierDelta) * promo.value) / 100) : promo.value;
    disc = Math.min(disc, promo.max_amount);
  }
  const sub = Math.max(0, base + tierDelta + ins - disc);
  const tax = Math.round(sub * 0.05);
  const total = sub + tax;
  const payable = isToken ? Math.round(total * 0.2) : total;
  return { base, tierDelta, ins, disc, tax, total, payable, isToken: !!isToken };
}

export function computeCustomBreakdown({ dest, nights, adults, children, hotelMult, mealPerNight, transportPerDay, includeFlights, activities }) {
  const guestFactor = adults + children * 0.6;
  const land = Math.round(dest.basePerDay * nights * hotelMult * guestFactor);
  const meals = Math.round(mealPerNight * nights * guestFactor);
  const flightPerPerson = dest.basePerDay > 7500 ? 28000 : 9500;
  const flightTotal = includeFlights ? Math.round(flightPerPerson * (adults + children * 0.85)) : 0;
  const transport = transportPerDay * (nights + 1) + flightTotal;
  const actUnit = activities.reduce((s, a) => s + a.price, 0);
  const acts = Math.round(actUnit * (adults + children * 0.7));
  const sub = land + meals + transport + acts;
  const tax = Math.round(sub * 0.05);
  return { land, meals, transport, activities: acts, tax, total: sub + tax };
}
