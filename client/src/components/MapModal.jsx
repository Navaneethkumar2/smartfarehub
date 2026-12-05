import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";

// Free embedded Google map (no API key). `query` is any place text; `places` adds quick-jump chips.
export function MapModalBody({ title, subtitle, query, places = [] }) {
  const { closeModal } = useApp();
  const [q, setQ] = useState(query);
  const enc = encodeURIComponent(q);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
        <div style={{ minWidth: 0 }}>
          <span className="badge badge-teal"><i className="fa-solid fa-location-dot"></i> Trip location</span>
          <h3 style={{ marginTop: 6 }}>{title}</h3>
          {subtitle && <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{subtitle}</div>}
        </div>
        <button className="icon-btn" onClick={closeModal} aria-label="Close"><i className="fa-solid fa-xmark"></i></button>
      </div>
      {places.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          <button type="button" className={`filter-pill ${q === query ? "active" : ""}`} onClick={() => setQ(query)}>Overview</button>
          {places.map((p) => {
            const pq = `${p}, ${query}`;
            return <button key={p} type="button" className={`filter-pill ${q === pq ? "active" : ""}`} onClick={() => setQ(pq)}>{p}</button>;
          })}
        </div>
      )}
      <div className="map-frame">
        <iframe key={q} title={`Map of ${title}`} src={`https://maps.google.com/maps?q=${enc}&z=${q === query ? 7 : 11}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen></iframe>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
        <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Showing: {q}</span>
        <a className="btn btn-outline btn-sm" href={`https://www.google.com/maps/search/?api=1&query=${enc}`} target="_blank" rel="noopener noreferrer"><i className="fa-solid fa-up-right-from-square"></i> Open in Google Maps</a>
      </div>
    </>
  );
}

export const pkgMap = (pkg) => ({ title: pkg.destinationName, subtitle: pkg.title, query: pkg.destinationName, places: pkg.placesCovered || [] });
export const destMap = (d) => ({ title: d.name, subtitle: [d.zone, d.country].filter(Boolean).join(" • "), query: [d.name, d.country].filter(Boolean).join(", "), places: d.cities || [] });
