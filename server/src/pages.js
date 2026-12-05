import { pool } from "./db.js";

// Default layout for each editable page. Admin edits are stored in site_content as "page:<name>"
// and replace the default for that page; "Reset" in the admin deletes the stored copy.
const ZONES = ["North India", "South India", "East India", "West India", "International"];
const pkgBlocks = (resultsTitle) => [
  { id: "filters", type: "block", block: "filters", enabled: true, title: "Filter Tours (sidebar)", lists: { categories: ["Family", "Honeymoon", "Adventure", "Group", "Weekend"], zones: ZONES } },
  { id: "results", type: "block", block: "results", enabled: true, title: resultsTitle },
];

export const PAGE_DEFAULTS = {
  home: {
    banner: {
      headline: "Explore India & the World with",
      highlight: "SmartFareHub",
      subline: "Curated Holiday Packages • Domestic & International Tours • Bespoke Trip Builder",
    },
    sections: [
      { id: "hero", type: "hero", enabled: true, title: "Hero slides", contentKey: "heroSlides" },
      {
        id: "popular-destinations", type: "destinations", enabled: true, bg: "plain", limit: 8,
        eyebrow: "✦ Destination Discovery", title: "Popular Destinations to Explore",
        subtitle: "Explore iconic Indian regions from Kashmir to Kerala and top global escapes.",
        ctaLabel: "View All Destinations →", ctaLink: "/destinations",
      },
      {
        id: "travel-mood", type: "cards", enabled: true, bg: "soft", columns: 4,
        eyebrow: "✦ Curated By Style", title: "Tours for Every Travel Mood", subtitle: "",
        ctaLabel: "Or Build Custom Trip →", ctaLink: "/customize",
        items: [
          { icon: "fa-people-roof", color: "teal", title: "Family Tours", text: "Kid-friendly resorts, comfortable pacing, and private SUVs across India & abroad.", linkLabel: "Explore Family Deals →", link: "/packages?category=Family" },
          { icon: "fa-heart", color: "coral", title: "Honeymoon Escapes", text: "Private pool villas, houseboats, candlelight dinners & serene island beaches.", linkLabel: "Explore Romantic Trips →", link: "/packages?category=Honeymoon" },
          { icon: "fa-mountain-sun", color: "gold", title: "Adventure Trails", text: "High-altitude passes, Himalayan treks, scuba diving & guided bike expeditions.", linkLabel: "Explore Adventures →", link: "/packages?category=Adventure" },
          { icon: "fa-bus", color: "dark", title: "Group Departures", text: "Fixed departure dates with dedicated tour captains, Indian meals & great company.", linkLabel: "Explore Group Tours →", link: "/packages?category=Group" },
        ],
      },
      {
        id: "trending", type: "packages", enabled: true, bg: "plain", source: "trending", limit: 6,
        eyebrow: "✦ Bestsellers", title: "Trending & Featured Tour Packages",
        subtitle: "Click the ⇄ icon on any two or three cards to compare itineraries and pricing side-by-side.",
        ctaLabel: "All Packages →", ctaLink: "/packages",
      },
      { id: "offers", type: "offers", enabled: true, bg: "plain", contentKey: "seasonalOffers", eyebrow: "✦ Limited-Time Savings", title: "Seasonal Offers & Special Deals", subtitle: "" },
      {
        id: "scope-tabs", type: "scopeTabs", enabled: true, bg: "plain", limit: 3,
        eyebrow: "✦ India & Beyond", title: "Domestic & International Tours",
        subtitle: "Switch seamlessly between incredible Indian circuits and international getaways.",
      },
      {
        id: "experiences", type: "experiences", enabled: true, bg: "soft", contentKey: "experiences",
        eyebrow: "✦ Handpicked Activities", title: "Popular Travel Experiences",
        subtitle: "Add unforgettable local adventures directly to your custom tour itinerary.",
        ctaLabel: "Add to Custom Tour →", ctaLink: "/customize",
      },
      { id: "testimonials", type: "testimonials", enabled: true, bg: "plain", contentKey: "testimonials", eyebrow: "✦ Verified Reviews", title: "Loved by Travellers Across India", subtitle: "" },
    ],
  },
  packages: {
    banner: {
      title: "Curated Tour Packages",
      subtitle: "Filter by destination, budget, travel style, duration, and departure month. Compare up to 3 packages side-by-side before you book.",
    },
    sections: pkgBlocks("Tour package results"),
  },
  destinations: {
    banner: {
      title: "Explore Destinations by Region, Country & State",
      subtitle: "Discover North, South, East, and West India circuits alongside handpicked global getaways—complete with best time to visit, popular cities, and curated packages.",
    },
    sections: [
      { id: "filters", type: "block", block: "filters", enabled: true, title: "Region tabs & search filters", lists: { zones: ZONES } },
      { id: "cards", type: "block", block: "cards", enabled: true, title: "Destination cards" },
    ],
  },
  domestic: {
    banner: {
      title: "Domestic Tour Packages",
      subtitle: "Handpicked India circuits — from Himalayan valleys to Kerala backwaters. Compare up to 3 packages side-by-side before you book.",
    },
    sections: pkgBlocks("Domestic tour package results"),
  },
  international: {
    banner: {
      title: "International Tour Packages",
      subtitle: "Curated global getaways with visa assistance, stays and transfers. Compare up to 3 packages side-by-side before you book.",
    },
    sections: pkgBlocks("International tour package results"),
  },
  customize: {
    banner: {
      title: "Plan Your Custom Trip",
      subtitle: "Pick your destination, travel dates, stay tier, transport, and experiences—watch your estimated package cost update in real time.",
    },
    sections: [
      { id: "trip", type: "block", block: "trip", enabled: true, title: "Destination & Travel Dates", contentKey: "customDestinations", lists: { cities: ["New Delhi (DEL)", "Mumbai (BOM)", "Bengaluru (BLR)", "Hyderabad (HYD)", "Chennai (MAA)", "Kolkata (CCU)"] } },
      { id: "travellers", type: "block", block: "travellers", enabled: true, title: "Number of Travellers" },
      { id: "hotel", type: "block", block: "hotel", enabled: true, title: "Hotel Preferences & Meal Plan", lists: {
        hotels: [
          { name: "3★ Boutique Stay", title: "3★ Boutique Stay", text: "Clean central hotels & homestays", badge: "Base Rate", badgeColor: "teal", mult: 1 },
          { name: "4★ Premium Resort", title: "4★ Premium Resort", text: "Top-rated resorts, pool & views", badge: "Most Popular", badgeColor: "coral", mult: 1.35 },
          { name: "5★ Luxury / Pool Villa", title: "5★ Luxury / Villa", text: "Palaces, private villas & spas", badge: "Signature", badgeColor: "gold", mult: 1.95 },
        ],
        meals: [
          { value: 0, label: "Daily Breakfast Only (CP)" },
          { value: 750, label: "Breakfast & Dinner (MAP) — +₹750/person/night" },
          { value: 1600, label: "All Meals Included (AP) — +₹1,600/person/night" },
        ],
      } },
      { id: "transport", type: "block", block: "transport", enabled: true, title: "Transportation & Flights", lists: {
        transports: [
          { name: "Private AC Sedan / Compact SUV", title: "Private AC Sedan", text: "Ideal for 2–3 guests with luggage", cost: 2200 },
          { name: "Private Innova Crysta SUV", title: "Innova Crysta SUV", text: "Spacious comfort for 4–6 guests", cost: 3600 },
          { name: "Tempo Traveller / Luxury Van", title: "Luxury Tempo Van", text: "Group travel up to 12 guests", cost: 5400 },
        ],
      } },
      { id: "activities", type: "block", block: "activities", enabled: true, title: "Add Curated Activities & Experiences", contentKey: "customActivities" },
      { id: "contact", type: "block", block: "contact", enabled: true, title: "Your Contact Details & Special Requests" },
      { id: "estimator", type: "block", block: "estimator", enabled: true, title: "Live Trip Cost Estimator" },
    ],
  },
};

export const PAGE_NAMES = Object.keys(PAGE_DEFAULTS);

const isBlock = (x) => x.type === "block";

export async function loadPage(name) {
  const [[row]] = await pool.query("SELECT data FROM site_content WHERE k=?", [`page:${name}`]);
  return resolvePage(name, row?.data);
}

function resolvePage(name, d) {
  const def = PAGE_DEFAULTS[name];
  if (!d) return { ...structuredClone(def), custom: false };
  let sections = Array.isArray(d.sections) ? d.sections : structuredClone(def.sections);
  // migrate configs saved with the old single "main" block: expand it into the individual blocks
  const mainAt = sections.findIndex((x) => x.type === "main");
  if (mainAt >= 0) {
    const old = sections[mainAt];
    const blocks = structuredClone(def.sections.filter(isBlock)).map((b) => (b.lists ? { ...b, lists: Object.fromEntries(Object.entries(b.lists).map(([k, v]) => [k, old.lists?.[k] ?? v])) } : b));
    sections = [...sections.slice(0, mainAt), ...blocks, ...sections.slice(mainAt + 1)];
  }
  sections = sections.map((x) => {
    const bd = isBlock(x) && def.sections.find((y) => y.id === x.id);
    return bd ? { ...bd, ...x, lists: bd.lists ? { ...bd.lists, ...(x.lists || {}) } : x.lists } : x;
  });
  return { banner: { ...def.banner, ...(d.banner || {}) }, sections, custom: true };
}

// all option lists of a page, merged (cities, hotels, transports, categories, zones, ...)
export async function pageLists(name) {
  const p = await loadPage(name);
  return Object.assign({}, ...p.sections.map((s) => s.lists || {}));
}

export async function loadAllPages() {
  const [rows] = await pool.query("SELECT k,data FROM site_content WHERE k LIKE 'page:%'");
  const stored = Object.fromEntries(rows.map((x) => [x.k, x.data]));
  return Object.fromEntries(PAGE_NAMES.map((n) => [n, resolvePage(n, stored[`page:${n}`])]));
}
