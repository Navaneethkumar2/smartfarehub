import { useMemo, useState } from "react";
import Sections, { PageBanner, usePage } from "../components/Sections.jsx";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import PackageCard from "../components/PackageCard.jsx";
import { formatINR } from "../utils.js";

const DEFAULTS = { q: "", scope: "", zone: "", category: "", budget: 180000, duration: "", month: "", stars: "0" };

export default function Packages() {
  const { packages } = useApp();
  const [sp] = useSearchParams();
  const [f, setF] = useState(() => ({
    ...DEFAULTS,
    q: sp.get("q") || sp.get("dest") || "", scope: sp.get("scope") || "", zone: sp.get("zone") || "",
    category: sp.get("category") || "", budget: Number(sp.get("budget")) || 180000, duration: sp.get("duration") || "",
    month: sp.get("month") || "", stars: sp.get("stars") || "0",
  }));
  const [sortBy, setSortBy] = useState("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const from = sp.get("from");
  const urlScope = sp.get("scope");
  const pageKey = urlScope === "Domestic" ? "domestic" : urlScope === "International" ? "international" : "packages";
  const pg = usePage(pageKey);
  const lists = pg.lists;
  const showFilters = pg.show("filters"), showResults = pg.show("results");
  const filtersFirst = pg.order("filters") < pg.order("results");
  const crumb = urlScope === "Domestic" ? "Domestic Tours" : urlScope === "International" ? "International Tours" : "Tour Packages";
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  // keep filters in sync when the URL changes (e.g. clicking nav links while on this page)
  const key = sp.toString();
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setF({
      ...DEFAULTS, q: sp.get("q") || sp.get("dest") || "", scope: sp.get("scope") || "", zone: sp.get("zone") || "",
      category: sp.get("category") || "", budget: Number(sp.get("budget")) || 180000, duration: sp.get("duration") || "",
      month: sp.get("month") || "", stars: sp.get("stars") || "0",
    });
  }

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const minStars = Number(f.stars);
    const res = packages.filter((p) => {
      if (q && !`${p.title} ${p.destinationName} ${p.zone} ${p.placesCovered.join(" ")}`.toLowerCase().includes(q)) return false;
      if (f.scope && p.scope !== f.scope) return false;
      if (f.zone && p.zone !== f.zone) return false;
      if (f.category && p.category !== f.category) return false;
      if (p.price > Number(f.budget)) return false;
      if (p.hotelStars < minStars) return false;
      if (f.duration === "short" && p.days > 4) return false;
      if (f.duration === "medium" && (p.days < 5 || p.days > 6)) return false;
      if (f.duration === "long" && p.days < 7) return false;
      if (f.month && !p.availableDates.some((d) => d.includes(f.month) || (f.month === "May" && d.includes("Jun")) || (f.month === "Apr" && d.includes("May")))) return false;
      return true;
    });
    const s = [...res];
    if (sortBy === "price-asc") s.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") s.sort((a, b) => b.price - a.price);
    else if (sortBy === "duration-asc") s.sort((a, b) => a.days - b.days);
    else if (sortBy === "rating-desc") s.sort((a, b) => b.rating - a.rating);
    else s.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    return s;
  }, [packages, f, sortBy]);

  const chips = [];
  if (from) chips.push(`From: ${from}`);
  if (f.q.trim()) chips.push(`Search: "${f.q.trim()}"`);
  if (f.scope) chips.push(f.scope);
  if (f.zone) chips.push(f.zone);
  if (f.category) chips.push(f.category);
  if (Number(f.budget) < 180000) chips.push(`Under ${formatINR(f.budget)}`);
  if (f.month) chips.push(`Month: ${f.month}`);

  const SortSelect = ({ style }) => (
    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="form-control" style={style}>
      <option value="recommended">Recommended</option><option value="price-asc">Price: Low to High</option>
      <option value="price-desc">Price: High to Low</option><option value="duration-asc">Duration: Shortest First</option>
      <option value="rating-desc">Top Customer Rated</option>
    </select>
  );

  return (
    <>
      <PageBanner page={pageKey} crumb={crumb} />
      <Sections page={pageKey} where="top" />

      <main className="section">
        <div className="container">
          {showFilters && showResults && <div className="mobile-filter-bar">
            <button className="btn btn-outline" onClick={() => setFiltersOpen((o) => !o)}><i className="fa-solid fa-sliders"></i> Filters &amp; Budget</button>
            <SortSelect style={{ maxWidth: 200 }} />
          </div>}

          <div className={showFilters && showResults ? (filtersFirst ? "layout-sidebar-left" : "layout-sidebar-right") : ""}>
            {showFilters && <aside className={`panel-card sticky-aside filters-panel ${filtersOpen ? "open-mobile" : ""}`} style={!filtersFirst ? { order: 2 } : undefined}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h3 style={{ fontSize: 18 }}>{pg.title("filters", "Filter Tours")}</h3>
                <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => setF(DEFAULTS)}>Reset All</button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div className="form-group"><label className="form-label">Destination or Package</label>
                  <input className="form-control" placeholder="Search Kashmir, Bali, Ladakh..." value={f.q} onChange={set("q")} /></div>
                <div className="form-group"><label className="form-label">Tour Scope</label>
                  <select className="form-control" value={f.scope} onChange={set("scope")}>
                    <option value="">All (Domestic &amp; International)</option><option value="Domestic">Domestic (India)</option><option value="International">International</option>
                  </select></div>
                <div className="form-group"><label className="form-label">Region / Zone</label>
                  <select className="form-control" value={f.zone} onChange={set("zone")}>
                    <option value="">All Regions</option>
                    {(lists.zones || []).map((z) => <option key={z}>{z}</option>)}
                  </select></div>
                <div className="form-group"><label className="form-label">Package Category</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {["", ...(lists.categories || [])].map((c) => (
                      <button key={c} type="button" className={`filter-pill ${f.category === c ? "active" : ""}`} onClick={() => setF((x) => ({ ...x, category: c }))}>{c || "All"}</button>
                    ))}
                  </div></div>
                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label className="form-label">Max Budget (Per Person)</label>
                    <strong style={{ fontSize: 13, color: "var(--accent-coral)" }}>{formatINR(f.budget)}</strong>
                  </div>
                  <input type="range" min="15000" max="180000" step="5000" value={f.budget} onChange={set("budget")} style={{ accentColor: "var(--accent-coral)" }} />
                </div>
                <div className="form-group"><label className="form-label">Duration</label>
                  <select className="form-control" value={f.duration} onChange={set("duration")}>
                    <option value="">Any Duration</option><option value="short">Short (Up to 4 Days)</option>
                    <option value="medium">Standard (5 – 6 Days)</option><option value="long">Extended (7+ Days)</option>
                  </select></div>
                <div className="form-group"><label className="form-label">Departure Month</label>
                  <select className="form-control" value={f.month} onChange={set("month")}>
                    <option value="">Any Available Date</option><option value="Dec">December 2026</option><option value="Jan">January 2027</option>
                    <option value="Feb">February 2027</option><option value="Mar">March 2027</option><option value="Apr">April 2027</option><option value="May">May – June 2027</option>
                  </select></div>
                <div className="form-group"><label className="form-label">Minimum Hotel Rating</label>
                  <select className="form-control" value={f.stars} onChange={set("stars")}>
                    <option value="0">Any Stay Category</option><option value="3">3★ &amp; Above</option><option value="4">4★ &amp; Above</option>
                  </select></div>
              </div>
            </aside>}

            {showResults && <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 20 }}>{list.length} Tour Package{list.length === 1 ? "" : "s"} Found</h2>
                  <p style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
                    {f.category ? `Showing ${f.category} tours tailored with verified stays & transfers.` : "All-inclusive stays, sightseeing & local transfers with 24×7 SmartFareHub concierge."}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }} className="header-cta-desktop">
                  <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>Sort by:</label>
                  <SortSelect style={{ width: "auto", minWidth: 190 }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
                {chips.map((c) => <span key={c} className="badge badge-teal">{c}</span>)}
              </div>
              <div className="grid-2">
                {list.length ? list.map((p) => <PackageCard key={p.id} pkg={p} />) : (
                  <div className="panel-card" style={{ gridColumn: "1/-1", textAlign: "center", padding: "48px 24px" }}>
                    <h3>No tour packages match those exact filters</h3>
                    <p style={{ color: "var(--text-secondary)", margin: "8px 0 18px" }}>Try increasing your budget slider, clearing filters, or design your own exact itinerary.</p>
                    <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                      <button className="btn btn-outline" onClick={() => setF(DEFAULTS)}>Reset Filters</button>
                      <Link to="/customize" className="btn btn-primary"><i className="fa-solid fa-wand-magic-sparkles"></i> Plan Custom Trip</Link>
                    </div>
                  </div>
                )}
              </div>
            </div>}
          </div>
        </div>
      </main>
      <Sections page={pageKey} where="bottom" />
    </>
  );
}
