export const FALLBACK_SVG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2B0B08"/><stop offset="100%" stop-color="#DC2612"/></linearGradient></defs>
  <rect width="800" height="500" fill="url(#g)"/><circle cx="640" cy="110" r="55" fill="#F97316" opacity="0.9"/>
  <path d="M0 390 L220 250 L410 360 L580 220 L800 380 L800 500 L0 500 Z" fill="#4A120C" opacity="0.9"/>
  <text x="50%" y="52%" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="24" font-weight="700">SmartFareHub Curated Destination</text></svg>`);

export const formatINR = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
export const TIER_LABEL = { standard: "Standard 3★", premium: "Premium 4★", luxury: "Luxury 5★" };
