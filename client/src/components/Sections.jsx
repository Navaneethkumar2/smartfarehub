import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import PackageCard from "./PackageCard.jsx";
import Img from "./Img.jsx";
import { formatINR } from "../utils.js";
import { MapModalBody, destMap } from "./MapModal.jsx";

// Link text with an automatic, gently moving arrow (a typed trailing "→" is ignored).
export function MoreLink({ label, style }) {
  const text = String(label || "").replace(/\s*(→|➜|➔|->|>>|»)+\s*$/u, "").trim();
  if (!text) return null;
  return <span className="link-more" style={style}>{text}<i className="fa-solid fa-arrow-right link-arrow" aria-hidden="true"></i></span>;
}

// Accepts internal paths ("/packages"), legacy "packages.html?x" links, and external URLs.
export function normalizeLink(l = "") {
  if (!l) return "";
  if (/^https?:\/\//i.test(l) || l.startsWith("mailto:")) return l;
  if (l.startsWith("/")) return l;
  return "/" + l.replace(".html", "");
}

export function SmartLink({ to, children, ...rest }) {
  const href = normalizeLink(to);
  if (!href) return <span {...rest}>{children}</span>;
  if (/^https?:\/\//i.test(href) || href.startsWith("mailto:")) return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
  return <Link to={href} {...rest}>{children}</Link>;
}

export const iconClass = (i = "fa-star") => (/\bfa-(solid|regular|brands)\b/.test(i) ? i : `fa-solid ${i.startsWith("fa-") ? i : "fa-" + i}`);

const COLORS = {
  teal: { bg: "var(--accent-teal-soft)", color: "var(--accent-teal)" },
  coral: { bg: "var(--accent-coral-soft)", color: "var(--accent-coral)" },
  gold: { bg: "var(--accent-gold-soft)", color: "#9E6307" },
  dark: { bg: "var(--bg-soft)", color: "var(--bg-dark)" },
};

export function PageBanner({ page, crumb }) {
  const { catalog } = useApp();
  const b = catalog.pages[page].banner;
  return (
    <section className="page-banner">
      <div className="container">
        <div className="breadcrumb"><Link to="/">Home</Link> <span>›</span> <span>{crumb}</span></div>
        <h1>{b.title}</h1>
        <p>{b.subtitle}</p>
      </div>
    </section>
  );
}

function Shell({ s, children }) {
  const soft = s.bg === "soft";
  return (
    <section className={soft ? "section-sm" : "section"} style={soft ? { background: "var(--bg-soft)", borderTop: "1px solid var(--border-light)", borderBottom: "1px solid var(--border-light)" } : undefined}>
      <div className="container">
        {(s.title || s.eyebrow) && (
          <div className="section-header">
            <div>
              {s.eyebrow && <div className="section-eyebrow">{s.eyebrow}</div>}
              {s.title && <h2 className="section-title">{s.title}</h2>}
              {s.subtitle && <p className="section-subtitle">{s.subtitle}</p>}
            </div>
            {s.ctaLabel && s.ctaLink && <SmartLink to={s.ctaLink} className="btn btn-outline">{s.ctaLabel}</SmartLink>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function filterPackages(packages, source = "trending") {
  if (source === "all") return packages;
  if (source === "trending") return packages.filter((p) => p.trending || p.featured);
  if (source === "Domestic" || source === "International") return packages.filter((p) => p.scope === source);
  return packages.filter((p) => p.category === source);
}

export const HOME_ZONES = ["North India", "South India", "West India", "East India"];

// The Popular Destinations grid (8 by default): one card per Indian region that opens that region,
// then the newest popular Domestic and International destinations. A newly added destination takes
// the place of the oldest card in its group.
export function homeDestinationCards(destinations, limit = 8) {
  const newest = (list) => list.map((d, i) => ({ d, i })).sort((x, y) => (y.d.addedAt || 0) - (x.d.addedAt || 0) || x.i - y.i).map((x) => x.d);
  const zoneCards = HOME_ZONES.map((zone) => {
    const inZone = newest(destinations.filter((d) => d.zone === zone));
    if (!inZone.length) return null;
    const rep = inZone.find((d) => d.popular) || inZone[0];
    return { key: "zone-" + zone, kind: "zone", zone, count: inZone.length, d: rep, names: inZone.map((d) => d.name) };
  }).filter(Boolean).slice(0, limit);
  const rest = Math.max(0, limit - zoneCards.length);
  const dom = newest(destinations.filter((d) => d.popular && d.scope === "Domestic"));
  const intl = newest(destinations.filter((d) => d.popular && d.scope === "International"));
  let nDom = Math.min(dom.length, Math.ceil(rest / 2));
  let nIntl = Math.min(intl.length, rest - Math.ceil(rest / 2));
  nDom = Math.min(dom.length, nDom + Math.max(0, rest - Math.ceil(rest / 2) - nIntl));
  nIntl = Math.min(intl.length, nIntl + Math.max(0, Math.ceil(rest / 2) - nDom));
  const one = (d) => ({ key: d.id, kind: "dest", d });
  return [...zoneCards, ...dom.slice(0, nDom).map(one), ...intl.slice(0, nIntl).map(one)];
}

function DestinationsSection({ s }) {
  const { destinations, packages, openModal } = useApp();
  return (
    <Shell s={s}>
      <div className="grid-4">
        {homeDestinationCards(destinations, s.limit || 8).map((c) => {
          const { d } = c;
          const zone = c.kind === "zone";
          const to = zone ? `/destinations?zone=${encodeURIComponent(c.zone)}` : `/destinations?zone=${encodeURIComponent(d.zone)}#${d.id}`;
          const map = zone ? { title: c.zone, subtitle: `${c.count} destination${c.count > 1 ? "s" : ""}`, query: c.zone, places: c.names } : destMap(d);
          return (
            <Link key={c.key} to={to} className="dest-card" aria-label={zone ? `Explore all ${c.zone} destinations` : d.name}>
              <Img src={d.image} alt={zone ? c.zone : d.name} loading="lazy" />
              <div className="dest-card-overlay">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="badge badge-dark">{zone ? c.zone : d.zone}</span>
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button type="button" className="pkg-action-pill" title="View on map" aria-label={`View ${zone ? c.zone : d.name} on map`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); openModal(<MapModalBody {...map} />); }}><i className="fa-solid fa-map-location-dot"></i></button>
                    <span className="badge badge-gold">{zone ? c.count : packages.filter((p) => p.destinationId === d.id).length || 1}+ Tours</span>
                  </span>
                </div>
                <div>
                  <h3>{zone ? `Explore ${c.zone}` : d.name}</h3>
                  <div className="dest-card-meta">{zone ? `${c.names.slice(0, 3).join(" • ")}${c.count > 3 ? " & more" : ""}` : `Best: ${d.bestTime} • From ${d.avgBudget}`}</div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}

export function CardItem({ it }) {
  const c = COLORS[it.color] || COLORS.coral;
  if (it.image) {
    return (
      <SmartLink to={it.link || (it.linkLabel ? "/packages" : "")} className="exp-card" style={{ display: "flex", flexDirection: "column" }}>
        <Img src={it.image} alt={it.title} loading="lazy" />
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
          <h3 style={{ fontSize: 17 }}>{it.title}</h3>
          <p style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>{it.text}</p>
          <MoreLink label={it.linkLabel} style={{ fontSize: 13, fontWeight: 700, color: c.color, marginTop: "auto" }} />
        </div>
      </SmartLink>
    );
  }
  return (
    <SmartLink to={it.link || (it.linkLabel ? "/packages" : "")} className="style-card">
      <div className="style-icon" style={{ background: c.bg, color: c.color }}><i className={iconClass(it.icon)}></i></div>
      <div><h3>{it.title}</h3><p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 4 }}>{it.text}</p></div>
      <MoreLink label={it.linkLabel} style={{ fontSize: 13, fontWeight: 700, color: c.color, marginTop: "auto" }} />
    </SmartLink>
  );
}

function CardsSection({ s }) {
  const cols = Number(s.columns) || 4;
  const cls = cols === 4 ? "style-grid" : cols === 2 ? "grid-2" : "grid-3";
  return <Shell s={s}><div className={cls}>{(s.items || []).map((it, i) => <CardItem key={i} it={it} />)}</div></Shell>;
}

function PackagesSection({ s }) {
  const { packages } = useApp();
  const list = filterPackages(packages, s.source).slice(0, s.limit || 6);
  return <Shell s={s}><div className="grid-3">{list.map((p) => <PackageCard key={p.id} pkg={p} />)}</div></Shell>;
}

function ScopeTabsSection({ s }) {
  const { packages } = useApp();
  const [tab, setTab] = useState("All");
  const n = s.limit || 3;
  const list = useMemo(() => tab === "All"
    ? [...packages.filter((p) => p.scope === "International").slice(0, n), ...packages.filter((p) => p.scope === "Domestic").slice(0, n)]
    : packages.filter((p) => p.scope === tab).slice(0, n), [packages, tab, n]);
  return (
    <Shell s={s}>
      <div className="filter-pills" style={{ marginBottom: 20 }}>
        {[["All", "fa-globe", "All (India & International)"], ["Domestic", "fa-landmark-dome", "Domestic India"], ["International", "fa-plane-departure", "International"]].map(([v, ic, l]) => (
          <button key={v} className={`filter-pill ${tab === v ? "active" : ""}`} onClick={() => setTab(v)}><i className={`fa-solid ${ic}`}></i> {l}</button>
        ))}
      </div>
      <div className="grid-3">{list.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
    </Shell>
  );
}

function OffersSection({ s }) {
  const { catalog, showToast } = useApp();
  const copy = (code) => { navigator.clipboard?.writeText(code).catch(() => {}); showToast(`Promo code ${code} copied! Apply it at Checkout.`, "success"); };
  return (
    <Shell s={s}>
      <div className="grid-3">
        {(catalog[s.contentKey] || []).map((o) => (
          <div key={o.id} className={`offer-card ${o.theme}`}>
            <div>
              <span className="badge" style={{ background: "rgba(255,255,255,0.18)", color: "#fff", marginBottom: 12 }}>{o.badge}</span>
              <h3 style={{ color: "#fff", fontSize: 20, marginBottom: 8 }}>{o.title}</h3>
              <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.85)" }}>{o.desc}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18, gap: 10, flexWrap: "wrap" }}>
              {o.code && <button className="promo-code-chip" onClick={() => copy(o.code)}>CODE: {o.code} <i className="fa-regular fa-copy"></i></button>}
              <SmartLink to={o.link} className="btn btn-sm" style={{ background: "#fff", color: "var(--bg-dark)" }}>Grab Deal →</SmartLink>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function ExperiencesSection({ s }) {
  const { catalog } = useApp();
  return (
    <Shell s={s}>
      <div className="grid-4">
        {(catalog[s.contentKey] || []).map((e, i) => (
          <div key={e.id || i} className="exp-card">
            <Img src={e.image} alt={e.title} loading="lazy" />
            <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span className="badge badge-teal">{e.tag}</span>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}><i className="fa-solid fa-star" style={{ color: "var(--accent-gold)" }}></i> {e.rating}</span>
              </div>
              <h3 style={{ fontSize: 16, marginBottom: 4 }}>{e.title}</h3>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 12 }}><i className="fa-solid fa-location-dot"></i> {e.location} • {e.duration}</div>
              <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
                <strong style={{ fontSize: 17 }}>{formatINR(e.price)}</strong>
                <Link to={`/customize?exp=${encodeURIComponent(e.title)}`} className="btn btn-outline btn-sm">Add to Trip</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function TestimonialsSection({ s }) {
  const { catalog } = useApp();
  return (
    <Shell s={s}>
      <div className="grid-3">
        {(catalog[s.contentKey] || []).map((t, i) => (
          <div key={i} className="testimonial-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--bg-dark)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14 }}>{t.avatar}</div>
                <div><div style={{ fontWeight: 700, fontSize: 14.5 }}>{t.name}</div><div style={{ fontSize: 12, color: "var(--accent-coral)", fontWeight: 600 }}>{t.trip}</div></div>
              </div>
              <div className="stars">{"★".repeat(Math.max(1, Math.min(5, Math.round(t.rating || 5))))}</div>
            </div>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>“{t.quote}”</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function TextSection({ s }) {
  return (
    <Shell s={{ ...s, title: "", eyebrow: "", ctaLabel: "" }}>
      <div className="panel-card" style={{ display: "grid", gridTemplateColumns: s.image ? "1fr 1fr" : "1fr", gap: 28, alignItems: "center", padding: 32 }}>
        <div style={{ textAlign: s.image ? "left" : "center" }}>
          {s.eyebrow && <div className="section-eyebrow">{s.eyebrow}</div>}
          <h2 className="section-title" style={{ marginBottom: 10 }}>{s.title}</h2>
          {s.subtitle && <p style={{ color: "var(--text-secondary)", fontSize: 15, marginBottom: 6 }}>{s.subtitle}</p>}
          {s.body && <p style={{ color: "var(--text-secondary)", whiteSpace: "pre-line", marginBottom: 16 }}>{s.body}</p>}
          {s.ctaLabel && s.ctaLink && <SmartLink to={s.ctaLink} className="btn btn-primary">{s.ctaLabel}</SmartLink>}
        </div>
        {s.image && <Img src={s.image} alt={s.title} style={{ width: "100%", height: 260, borderRadius: 16 }} />}
      </div>
    </Shell>
  );
}

const MAP = {
  destinations: DestinationsSection, cards: CardsSection, packages: PackagesSection, scopeTabs: ScopeTabsSection,
  offers: OffersSection, experiences: ExperiencesSection, testimonials: TestimonialsSection, text: TextSection,
};

// Built-in page blocks (filters, results, form steps…) are configured like any other section.
export function usePage(page) {
  const { catalog } = useApp();
  const all = catalog.pages[page].sections;
  const lists = Object.assign({}, ...all.map((s) => s.lists || {}));
  const blocks = all.filter((s) => s.type === "block");
  const find = (id) => blocks.find((b) => b.block === id);
  return {
    all, lists, blocks,
    get: find,
    show: (id) => !!find(id) && find(id).enabled !== false,
    order: (id) => all.findIndex((s) => s.type === "block" && s.block === id),
    title: (id, fallback) => find(id)?.title || fallback,
  };
}

export default function Sections({ page, where, hero }) {
  const { catalog } = useApp();
  const all = catalog.pages[page].sections;
  const firstB = all.findIndex((s) => s.type === "block");
  let list = all.map((s, i) => ({ s, i }));
  if (where === "top") list = firstB < 0 ? list : list.filter((x) => x.i < firstB);
  else if (where === "bottom") list = firstB < 0 ? [] : list.filter((x) => x.i > firstB);
  return (
    <>
      {list.filter(({ s }) => s.enabled !== false && s.type !== "block").map(({ s }) => {
        if (s.type === "hero") return hero ? <div key={s.id}>{hero}</div> : null;
        const C = MAP[s.type];
        return C ? <C key={s.id} s={s} /> : null;
      })}
    </>
  );
}
