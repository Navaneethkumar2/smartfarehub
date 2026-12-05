import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import PackageCard from "../components/PackageCard.jsx";
import Img from "../components/Img.jsx";
import { formatINR } from "../utils.js";
import Sections from "../components/Sections.jsx";

const SCOPE_CFG = {
  "": { placeholder: "Kashmir, Kerala, Bali...", sub: "Search city, state or country", label: "Trending:", trending: ["Kashmir", "Bali", "Kerala", "Switzerland", "Vietnam", "Dubai", "Ladakh"], tags: { Family: "FLAT ₹5K OFF", Honeymoon: "VILLA UPGRADE", Adventure: "POPULAR", Group: "BEST VALUE" } },
  Domestic: { placeholder: "Kashmir, Kerala, Ladakh, Goa...", sub: "Search Indian state, city or hill station", label: "Trending India:", trending: ["Kashmir", "Kerala", "Ladakh", "Rajasthan", "Goa", "Himachal", "Andaman"], tags: { Family: "FLAT ₹5K OFF", Honeymoon: "HOUSEBOAT", Adventure: "HIMALAYAN", Group: "FIXED DATES" } },
  International: { placeholder: "Switzerland, Bali, Vietnam, Dubai...", sub: "Search country or international city", label: "Trending Global:", trending: ["Switzerland", "Bali", "Vietnam", "Dubai"], tags: { Family: "VISA ASSIST", Honeymoon: "POOL VILLA", Adventure: "CRUISE & ALPS", Group: "GROUP SAVER" } },
};
const FROM_DOMESTIC = [
  { value: "Delhi", label: "New Delhi", sub: "DEL, Indira Gandhi Intl" }, { value: "Mumbai", label: "Mumbai", sub: "BOM, Chhatrapati Shivaji" },
  { value: "Bengaluru", label: "Bengaluru", sub: "BLR, Kempegowda Intl" }, { value: "Hyderabad", label: "Hyderabad", sub: "HYD, Rajiv Gandhi Intl" },
  { value: "Chennai", label: "Chennai", sub: "MAA, Chennai Intl" }, { value: "Kolkata", label: "Kolkata", sub: "CCU, Netaji Subhas Intl" },
  { value: "Pune", label: "Pune", sub: "PNQ, Pune Airport" }, { value: "Ahmedabad", label: "Ahmedabad", sub: "AMD, Sardar Vallabhbhai" },
  { value: "Kochi", label: "Kochi", sub: "COK, Cochin Intl" },
];
const FROM_INTL = [
  { value: "Delhi", label: "New Delhi (Intl)", sub: "DEL, Intl Departures Hub" }, { value: "Mumbai", label: "Mumbai (Intl)", sub: "BOM, Intl Departures Hub" },
  { value: "Bengaluru", label: "Bengaluru (Intl)", sub: "BLR, Intl Departures Hub" }, { value: "Dubai", label: "Dubai", sub: "DXB, Dubai International" },
  { value: "Singapore", label: "Singapore", sub: "SIN, Changi Airport" }, { value: "London", label: "London", sub: "LHR, Heathrow Airport" },
  { value: "New York", label: "New York", sub: "JFK, John F. Kennedy Intl" }, { value: "Bangkok", label: "Bangkok", sub: "BKK, Suvarnabhumi Intl" },
];
const FROM_ALL = [...FROM_DOMESTIC, ...FROM_INTL.filter((c) => !FROM_DOMESTIC.some((d) => d.value === c.value))];
const CATS = [["", "Regular Packages"], ["Family", "Family Tours"], ["Honeymoon", "Honeymoon"], ["Adventure", "Adventure"], ["Group", "Group Departures"]];

function Hero() {
  const { catalog } = useApp();
  const slides = catalog.heroSlides;
  const banner = catalog.pages.home.banner;
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [slides.length]);
  const s = slides[idx];
  return (
    <>
      <div className="hero-bg-slides">
        {slides.map((sl, i) => <div key={i} className={`hero-slide ${i === idx ? "active" : ""}`}><Img src={sl.image} alt={sl.title} /></div>)}
      </div>
      <div className="hero-overlay"></div>
      <div className="container mmt-hero-inner">
        <div className="mmt-top-bar">
          <div>
            <h1 className="mmt-hero-headline">{banner.headline} <span style={{ color: "#FB923C" }}>{banner.highlight}</span></h1>
            <p className="mmt-hero-sub">{banner.subline}</p>
          </div>
          <div className="mmt-spotlight-pill">
            <span style={{ fontWeight: 700, color: "#FBBF24" }}><i className="fa-solid fa-star"></i> {s.tag}</span>
            <span style={{ fontWeight: 600 }}>{s.title} • From {s.price}</span>
            <Link to={`/packages/${s.pkgId}`} style={{ color: "#fff", textDecoration: "underline", fontWeight: 700 }}>View →</Link>
            <div className="hero-slide-dots">
              {slides.map((_, i) => <button key={i} type="button" className={`hero-slide-dot ${i === idx ? "active" : ""}`} aria-label={`Slide ${i + 1}`} onClick={() => setIdx(i)} />)}
            </div>
          </div>
        </div>
        <SearchWidget />
        <div className="mmt-explore-strip">
          <Link to="/destinations" className="mmt-explore-link"><i className="fa-solid fa-compass" style={{ color: "var(--accent-primary)" }}></i> Explore Destinations</Link>
          <Link to="/destinations?zone=North India" className="mmt-explore-link"><i className="fa-solid fa-mountain" style={{ color: "var(--bg-dark)" }}></i> North India</Link>
          <Link to="/destinations?zone=South India" className="mmt-explore-link"><i className="fa-solid fa-water" style={{ color: "var(--accent-green)" }}></i> South India</Link>
          <Link to="/packages?scope=International" className="mmt-explore-link"><i className="fa-solid fa-earth-americas" style={{ color: "var(--accent-primary)" }}></i> International Trips</Link>
          <Link to="/customize" className="mmt-explore-link" style={{ color: "var(--accent-primary)" }}><i className="fa-solid fa-wand-magic-sparkles"></i> Plan Custom Trip</Link>
        </div>
      </div>
    </>
  );
}

function SearchWidget() {
  const { destinations, packages } = useApp();
  const navigate = useNavigate();
  const [scope, setScope] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("Delhi");
  const [q, setQ] = useState("");
  const [month, setMonth] = useState("");
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState("");
  const [flights, setFlights] = useState(false);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [stars, setStars] = useState("0");
  const [popOpen, setPopOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const wrapRef = useRef(null);

  const cfg = SCOPE_CFG[scope];
  const fromList = scope === "International" ? FROM_INTL : scope === "Domestic" ? FROM_DOMESTIC : FROM_ALL;
  const fromSel = fromList.find((c) => c.value === from) || fromList[0];

  useEffect(() => {
    if (!fromList.some((c) => c.value === from)) setFrom(fromList[0].value);
  }, [scope]); // eslint-disable-line

  useEffect(() => {
    const onDoc = (e) => { if (!e.target.closest(".mmt-cell")) { setSuggestOpen(false); setPopOpen(false); } };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const items = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const d = destinations.filter((x) => (!scope || x.scope === scope) && (x.name.toLowerCase().includes(ql) || x.cities.some((c) => c.toLowerCase().includes(ql))));
    const p = packages.filter((x) => (!scope || x.scope === scope) && (x.title.toLowerCase().includes(ql) || x.destinationName.toLowerCase().includes(ql)));
    return [
      ...d.slice(0, 4).map((x) => ({ label: x.name, sub: `${x.zone} • ${x.cities.slice(0, 3).join(", ")}`, url: `/packages?q=${encodeURIComponent(x.name.split(",")[0])}` })),
      ...p.slice(0, 3).map((x) => ({ label: x.title, sub: `${x.durationLabel} • ${formatINR(x.price)}`, url: `/packages/${x.id}` })),
    ];
  }, [q, scope, destinations, packages]);

  const search = (override) => {
    const params = new URLSearchParams();
    const query = override ?? q.trim();
    if (from) params.set("from", from);
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    if (scope) params.set("scope", scope);
    if (month) params.set("month", month);
    if (budget) params.set("budget", budget);
    if (duration) params.set("duration", duration);
    if (stars !== "0") params.set("stars", stars);
    if (flights) params.set("flights", "1");
    navigate("/packages" + (params.toString() ? "?" + params.toString() : ""));
  };

  const total = adults + children;
  return (
    <div className="mmt-widget-wrap" ref={wrapRef}>
      <form autoComplete="off" onSubmit={(e) => { e.preventDefault(); search(); }}>
        <div className="mmt-search-card">
          <div className="mmt-card-meta-row">
            <div className="mmt-scope-bar" role="group" aria-label="Tour Scope">
              {[["", "All Tours"], ["Domestic", "Domestic India"], ["International", "International"]].map(([v, l]) => (
                <button key={v} type="button" className={`mmt-scope-btn ${scope === v ? "active" : ""}`} onClick={() => setScope(v)}>{l}</button>
              ))}
            </div>
            <label className="mmt-flights-toggle">
              <input type="checkbox" checked={flights} onChange={(e) => setFlights(e.target.checked)} />
              <span><i className="fa-solid fa-plane-up" style={{ color: "var(--accent-primary)" }}></i> With Flights</span>
            </label>
          </div>

          <div className="mmt-search-grid">
            <div className="mmt-cell">
              <label htmlFor="search-from">From City</label>
              <select id="search-from" value={fromSel.value} onChange={(e) => setFrom(e.target.value)}>
                {fromList.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <span className="mmt-cell-sub">{fromSel.sub}</span>
            </div>

            <div className="mmt-cell">
              <label htmlFor="search-dest">To Destination / Package</label>
              <input type="text" id="search-dest" placeholder={cfg.placeholder} value={q} onChange={(e) => { setQ(e.target.value); setSuggestOpen(true); }} onFocus={() => setSuggestOpen(true)} />
              <span className="mmt-cell-sub">{cfg.sub}</span>
              <div className={`search-autocomplete ${suggestOpen && items.length ? "open" : ""}`}>
                {items.map((it, i) => (
                  <div key={i} className="search-suggest-item" onClick={() => navigate(it.url)}>
                    <div><div style={{ fontWeight: 700, fontSize: 13.5 }}>{it.label}</div><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{it.sub}</div></div>
                    <span style={{ color: "var(--accent-coral)", fontWeight: 700 }}>→</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mmt-cell">
              <label htmlFor="search-month">Departure Month</label>
              <select id="search-month" value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="">Any Date</option><option value="Dec">Dec 2026</option><option value="Jan">Jan 2027</option>
                <option value="Feb">Feb 2027</option><option value="Mar">Mar 2027</option><option value="Apr">Apr – Jun 2027</option>
              </select>
              <span className="mmt-cell-sub">Flexible departure dates</span>
            </div>

            <div className="mmt-cell">
              <label htmlFor="search-budget">Max Budget &amp; Days</label>
              <select id="search-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="">Any Budget</option><option value="25000">Under ₹25,000</option><option value="40000">Under ₹40,000</option>
                <option value="60000">Under ₹60,000</option><option value="150000">Up to ₹1,50,000</option>
              </select>
              <span className="mmt-cell-sub">
                <select className="mmt-sub-select" aria-label="Trip Duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="">Duration: Any</option><option value="short">Duration: Up to 4 Days</option>
                  <option value="medium">Duration: 5–6 Days</option><option value="long">Duration: 7+ Days</option>
                </select>
              </span>
            </div>

            <div className="mmt-cell">
              <label>Travellers &amp; Hotel</label>
              <button type="button" className="mmt-traveller-trigger" aria-expanded={popOpen} onClick={() => setPopOpen((o) => !o)}>
                <span>{children > 0 ? `${adults}A, ${children}C` : `${total} Adult${total > 1 ? "s" : ""}`}</span>
                <i className="fa-solid fa-chevron-down" style={{ fontSize: 12, color: "var(--text-muted)" }}></i>
              </button>
              <span className="mmt-cell-sub">{stars === "0" ? "All Stays" : `${stars}★+ Hotels`} • Twin sharing</span>
              <div className={`mmt-popover ${popOpen ? "open" : ""}`}>
                <div className="mmt-pop-row">
                  <div><strong style={{ fontSize: 13.5 }}>Adults</strong><div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>12+ yrs</div></div>
                  <div className="stepper-control">
                    <button type="button" className="stepper-btn" onClick={() => setAdults((a) => Math.max(1, a - 1))}>−</button>
                    <strong>{adults}</strong>
                    <button type="button" className="stepper-btn" onClick={() => setAdults((a) => Math.min(14, a + 1))}>+</button>
                  </div>
                </div>
                <div className="mmt-pop-row">
                  <div><strong style={{ fontSize: 13.5 }}>Children</strong><div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>2–11 yrs</div></div>
                  <div className="stepper-control">
                    <button type="button" className="stepper-btn" onClick={() => setChildren((c) => Math.max(0, c - 1))}>−</button>
                    <strong>{children}</strong>
                    <button type="button" className="stepper-btn" onClick={() => setChildren((c) => Math.min(8, c + 1))}>+</button>
                  </div>
                </div>
                <div style={{ paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
                  <strong style={{ fontSize: 12.5, display: "block", marginBottom: 8 }}>Preferred Stay Rating</strong>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {[["0", "Any"], ["3", "3★+"], ["4", "4★+"]].map(([v, l]) => (
                      <button key={v} type="button" className={`filter-pill ${stars === v ? "active" : ""}`} style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => setStars(v)}>{l}</button>
                    ))}
                  </div>
                </div>
                <button type="button" className="btn btn-primary btn-sm btn-block" style={{ marginTop: 12 }} onClick={() => setPopOpen(false)}>Apply</button>
              </div>
            </div>
          </div>

          <div className="mmt-fare-row">
            <span className="mmt-fare-label">Select a Special Trip Type:</span>
            {CATS.map(([v, l]) => (
              <button key={v} type="button" className={`mmt-fare-pill ${category === v ? "active" : ""}`} onClick={() => setCategory(v)}>
                <span>{l}</span>
                {v && <span className="mmt-fare-tag">{cfg.tags[v]}</span>}
              </button>
            ))}
          </div>

          <div className="mmt-trending-row">
            <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}><i className="fa-solid fa-fire" style={{ color: "var(--accent-primary)" }}></i> {cfg.label}</span>
            {cfg.trending.map((t) => <button key={t} type="button" className="mmt-trending-chip" onClick={() => { setQ(t); search(t); }}>{t}</button>)}
          </div>
        </div>
        <div className="mmt-search-cta-wrap"><button type="submit" className="mmt-search-btn">Search</button></div>
      </form>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Sections page="home" hero={<section className="hero-section"><Hero /></section>} />
    </main>
  );
}
