// Helpers for the "Tours for Every Travel Mood" style cards: icon suggestion from the card name
// and dynamic link targets that point at the Tour Packages page.

// [keywords, Font Awesome icon]. First match wins, so more specific themes come first.
const ICON_RULES = [
  [["honeymoon", "romantic", "romance", "couple", "love", "anniversary"], "fa-heart"],
  [["family", "kids", "children"], "fa-people-roof"],
  [["adventure", "trek", "hiking", "expedition", "rafting", "camping", "trail"], "fa-mountain-sun"],
  [["group", "departure", "friends", "bus", "coach"], "fa-bus"],
  [["beach", "island", "coast", "sea", "goa", "andaman", "maldives", "sand"], "fa-umbrella-beach"],
  [["wildlife", "safari", "jungle", "forest", "national park", "nature", "animal", "tiger"], "fa-paw"],
  [["pilgrim", "spiritual", "temple", "religious", "yatra", "divine", "heritage temple"], "fa-place-of-worship"],
  [["heritage", "culture", "cultural", "history", "historic", "fort", "palace", "royal"], "fa-landmark"],
  [["luxury", "premium", "resort", "villa", "deluxe", "5 star", "five star"], "fa-gem"],
  [["weekend", "getaway", "short", "quick", "short break"], "fa-calendar-days"],
  [["budget", "cheap", "affordable", "value", "saver", "economy"], "fa-wallet"],
  [["solo", "backpack", "single"], "fa-person-walking-luggage"],
  [["snow", "winter", "ski", "ice", "himalaya", "kashmir"], "fa-snowflake"],
  [["hill", "mountain", "valley", "peak", "himachal", "ladakh"], "fa-mountain"],
  [["desert", "dune", "rajasthan"], "fa-sun"],
  [["backwater", "houseboat", "kerala", "lake", "river"], "fa-water"],
  [["cruise", "ship", "boat", "yacht"], "fa-ship"],
  [["wellness", "spa", "yoga", "ayurveda", "retreat", "relax", "meditation"], "fa-spa"],
  [["food", "culinary", "cuisine", "foodie", "street food"], "fa-utensils"],
  [["photo", "photography", "scenic", "sightseeing"], "fa-camera"],
  [["flight", "air", "fly", "international", "abroad", "overseas", "world", "global"], "fa-plane-departure"],
  [["corporate", "business", "office", "mice", "conference"], "fa-briefcase"],
  [["senior", "elder", "parents"], "fa-person-cane"],
  [["festival", "celebration", "party", "new year", "diwali"], "fa-champagne-glasses"],
  [["road", "drive", "bike", "biking", "motorcycle", "car"], "fa-car-side"],
  [["student", "school", "college", "education"], "fa-graduation-cap"],
  [["offer", "deal", "discount", "sale"], "fa-tags"],
];
export const DEFAULT_ICON = "fa-compass";

export function suggestIcon(name = "") {
  const t = ` ${String(name).toLowerCase().replace(/[^a-z0-9 ]+/g, " ")} `;
  if (!t.trim()) return "";
  for (const [words, icon] of ICON_RULES) if (words.some((w) => t.includes(` ${w} `) || t.includes(` ${w}s `) || t.includes(` ${w}`))) return icon;
  return DEFAULT_ICON;
}

const GENERIC = /\b(tours?|trips?|escapes?|trails?|packages?|holidays?|vacations?|getaways?|departures?|deals?|travel|for|every|the|and|best)\b/gi;

// Link targets offered in the card form. `value` is stored on the card as linkMode.
export function linkOptions(categories = []) {
  return [
    ["auto", "Automatic — match the card name"],
    ...categories.map((c) => [`category:${c}`, `Tour Packages — ${c}`]),
    ["scope:Domestic", "Tour Packages — Domestic only"],
    ["scope:International", "Tour Packages — International only"],
    ["all", "Tour Packages — all packages"],
    ["custom-trip", "Plan Custom Trip page"],
    ["custom", "Custom link (type a URL)…"],
  ];
}

export function autoLink(title = "", categories = []) {
  const t = String(title).trim();
  if (!t) return "/packages";
  const cat = categories.find((c) => new RegExp(`\\b${c}\\b`, "i").test(t));
  if (cat) return `/packages?category=${encodeURIComponent(cat)}`;
  if (/\binternational|abroad|overseas\b/i.test(t)) return "/packages?scope=International";
  if (/\bdomestic|india\b/i.test(t)) return "/packages?scope=Domestic";
  const q = t.replace(GENERIC, " ").replace(/\s+/g, " ").trim();
  return q ? `/packages?q=${encodeURIComponent(q)}` : "/packages";
}

export function resolveLink(mode, title, custom, categories) {
  if (mode === "auto") return autoLink(title, categories);
  if (mode === "all") return "/packages";
  if (mode === "custom-trip") return "/customize";
  if (mode === "custom") return custom || "";
  if (mode.startsWith("category:")) return `/packages?category=${encodeURIComponent(mode.slice(9))}`;
  if (mode.startsWith("scope:")) return `/packages?scope=${mode.slice(6)}`;
  return custom || "";
}

// Work out the mode of an existing card that has only a saved `link`.
export function inferMode(item, categories) {
  if (item.linkMode) return item.linkMode;
  const l = item.link || "";
  if (!item.title && !l) return "auto";
  const m = l.match(/^\/packages\?category=([^&]+)$/);
  if (m && categories.includes(decodeURIComponent(m[1]))) return `category:${decodeURIComponent(m[1])}`;
  if (l === "/packages") return "all";
  if (l === "/customize") return "custom-trip";
  return "custom";
}

export const stripArrow = (s = "") => String(s).replace(/\s*(→|➜|➔|->|>>|»)+\s*$/u, "").trim();

export const ICON_CHOICES = [...new Set([...ICON_RULES.map((r) => r[1]), DEFAULT_ICON])];
