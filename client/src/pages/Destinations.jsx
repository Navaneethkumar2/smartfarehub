import { useEffect, useMemo, useState } from "react";
import Sections, { PageBanner, usePage } from "../components/Sections.jsx";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import Img from "../components/Img.jsx";
import { formatINR } from "../utils.js";
import { MapModalBody, destMap } from "../components/MapModal.jsx";

const LBL = { fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: 6 };

function DestPackagesModal({ dest }) {
  const { packages, closeModal } = useApp();
  const matching = packages.filter((p) => p.destinationId === dest.id);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
        <div><span className="badge badge-teal">{dest.zone} • {dest.country}</span><h3 style={{ marginTop: 6 }}>Available Packages in {dest.name}</h3></div>
        <button className="icon-btn" onClick={closeModal}><i className="fa-solid fa-xmark"></i></button>
      </div>
      {matching.length ? matching.map((p) => (
        <div key={p.id} style={{ display: "flex", gap: 14, alignItems: "center", padding: 14, border: "1px solid var(--border-light)", borderRadius: 14, marginBottom: 12, flexWrap: "wrap" }}>
          <Img src={p.images[0]} alt={p.title} style={{ width: 110, height: 82, borderRadius: 10 }} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 12, color: "var(--accent-teal)", fontWeight: 700 }}>{p.category} • {p.durationLabel}</div>
            <h4 style={{ fontSize: 16, margin: "2px 0 4px" }}>{p.title}</h4>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>Places: {p.placesCovered.join(" → ")}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 800, fontSize: 18, color: "var(--bg-dark)" }}>{formatINR(p.price)}</div>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <Link to={`/packages/${p.id}`} onClick={closeModal} className="btn btn-outline btn-sm">Details</Link>
              <Link to={`/checkout?pkg=${p.id}`} onClick={closeModal} className="btn btn-primary btn-sm">Book</Link>
            </div>
          </div>
        </div>
      )) : <p style={{ color: "var(--text-secondary)" }}>Custom packages are available on demand for {dest.name}.</p>}
      <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", paddingTop: 14, borderTop: "1px solid var(--border-light)" }}>
        <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Prefer custom hotels or extra nights?</span>
        <Link to={`/customize?dest=${dest.id}`} onClick={closeModal} className="btn btn-secondary btn-sm"><i className="fa-solid fa-wand-magic-sparkles"></i> Customize {dest.name} Tour</Link>
      </div>
    </>
  );
}

export default function Destinations() {
  const { destinations, packages, openModal } = useApp();
  const pg = usePage("destinations");
  const ZONES = ["All", ...(pg.lists.zones || [])];
  const [sp] = useSearchParams();
  const { hash } = useLocation();
  const [zone, setZone] = useState(sp.get("zone") || "All");
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");

  useEffect(() => { setZone(sp.get("zone") || "All"); }, [sp]);
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
  }, [hash, zone]);

  const countries = useMemo(() => [...new Set(destinations.map((d) => d.country))], [destinations]);
  const states = useMemo(() => [...new Set(destinations.map((d) => d.state))], [destinations]);

  const filtered = destinations.filter((d) => {
    if (zone !== "All" && d.zone !== zone) return false;
    if (country && d.country !== country) return false;
    if (state && d.state !== state) return false;
    const ql = q.trim().toLowerCase();
    if (ql && !`${d.name} ${d.country} ${d.state} ${d.cities.join(" ")} ${d.highlights.join(" ")}`.toLowerCase().includes(ql)) return false;
    return true;
  });

  return (
    <>
      <PageBanner page={"destinations"} crumb="Destinations" />
      <Sections page={"destinations"} where="top" />
      <main className="section">
        <div className="container">
          {(() => {
            const parts = [];
            if (pg.show("filters")) parts.push([pg.order("filters"), <div key="f" className="panel-card">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div className="filter-pills">
                {ZONES.map((z) => <button key={z} className={`filter-pill ${zone === z ? "active" : ""}`} onClick={() => setZone(z)}>{z === "All" ? "All Destinations" : z}</button>)}
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-secondary)" }}>Showing {filtered.length} destination{filtered.length === 1 ? "" : "s"}</span>
            </div>
            <div className="grid-3" style={{ gap: 14 }}>
              <div className="form-group"><label className="form-label">Search City, State or Attraction</label>
                <input className="form-control" placeholder="e.g. Manali, Jaipur, Alleppey, Bali..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Filter by Country</label>
                <select className="form-control" value={country} onChange={(e) => setCountry(e.target.value)}><option value="">All Countries</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Filter by State / Province</label>
                <select className="form-control" value={state} onChange={(e) => setState(e.target.value)}><option value="">All States</option>{states.map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
          </div>]);
            if (pg.show("cards")) parts.push([pg.order("cards"), <div key="c" className="grid-2" style={{ gap: 24 }}>
            {!filtered.length && <div className="panel-card" style={{ gridColumn: "1/-1", textAlign: "center", padding: 42 }}><h3>No matching destinations found</h3><p style={{ color: "var(--text-secondary)", marginTop: 6 }}>Try clearing your search or switching regions.</p></div>}
            {filtered.map((d) => {
              const n = packages.filter((p) => p.destinationId === d.id).length;
              return (
                <article key={d.id} id={d.id} className="panel-card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <div style={{ position: "relative", height: 230 }}>
                    <Img src={d.image} alt={d.name} style={{ width: "100%", height: "100%" }} loading="lazy" />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(43,11,8,0.08) 40%,rgba(34,8,6,0.86) 100%)", padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span className="badge badge-dark">{d.zone}</span><span className="badge badge-gold">Best Time: {d.bestTime}</span>
                      </div>
                      <div><div style={{ fontSize: 12, color: "rgba(255,255,255,0.82)", fontWeight: 600 }}>{d.country} • {d.state}</div><h2 style={{ color: "#fff", fontSize: 24 }}>{d.name}</h2></div>
                    </div>
                  </div>
                  <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                    <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{d.description}</p>
                    <div><div style={LBL}>Popular Cities &amp; Tourist Spots</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{d.cities.map((c) => <span key={c} className="pkg-chip"><i className="fa-solid fa-location-dot" style={{ color: "var(--accent-primary)" }}></i> {c}</span>)}</div></div>
                    <div><div style={LBL}>Top Experiences</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{d.highlights.map((h) => <span key={h} className="badge badge-teal"><i className="fa-solid fa-star"></i> {h}</span>)}</div></div>
                    <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid var(--border-light)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <div>
                        <span style={{ fontSize: 12, color: "var(--text-muted)", display: "block" }}>Packages starting from</span>
                        <strong style={{ fontSize: 18, color: "var(--bg-dark)" }}>{d.avgBudget}</strong>
                        <span style={{ fontSize: 12, color: "var(--accent-teal)", fontWeight: 700, marginLeft: 6 }}>({n} curated tour{n === 1 ? "" : "s"})</span>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openModal(<MapModalBody {...destMap(d)} />)}><i className="fa-solid fa-map-location-dot"></i> View Map</button>
                        <button className="btn btn-outline btn-sm" onClick={() => openModal(<DestPackagesModal dest={d} />)}>View Packages</button>
                        <Link to={`/customize?dest=${d.id}`} className="btn btn-primary btn-sm">Customize</Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>]);
            return <div style={{ display: "grid", gap: 28 }}>{parts.sort((a, b) => a[0] - b[0]).map((x) => x[1])}</div>;
          })()}
        </div>
      </main>
      <Sections page={"destinations"} where="bottom" />
    </>
  );
}
