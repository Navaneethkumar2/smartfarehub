import Img from "../../components/Img.jsx";
import PackageCard from "../../components/PackageCard.jsx";
import { CardItem } from "../../components/Sections.jsx";
import { formatINR } from "../../utils.js";
import { suggestIcon } from "./cardHelpers.js";

const lines = (v) => (Array.isArray(v) ? v : String(v || "").split("\n").map((x) => x.trim()).filter(Boolean));

export function CardPreview({ f }) {
  const it = { ...f, title: f.title || "Card name", text: f.text || "Your short description appears here.", icon: f.icon || suggestIcon(f.title) || "fa-compass", color: f.color || "teal" };
  return <div style={{ width: "100%" }}><CardItem it={{ ...it, link: it.link || "/packages" }} /></div>;
}

export function ExperiencePreview({ f }) {
  return (
    <div className="exp-card" style={{ width: "100%" }}>
      <Img src={f.image} alt="" />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span className="badge badge-teal">{f.tag || "Tag"}</span>
          <span style={{ fontSize: 12.5, fontWeight: 700 }}><i className="fa-solid fa-star" style={{ color: "var(--accent-gold)" }}></i> {f.rating || "4.8"}</span>
        </div>
        <h3 style={{ fontSize: 16, marginBottom: 4 }}>{f.title || "Experience title"}</h3>
        <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 12 }}><i className="fa-solid fa-location-dot"></i> {f.location || "Location"} • {f.duration || "Duration"}</div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
          <strong style={{ fontSize: 17 }}>{formatINR(Number(f.price) || 0)}</strong>
          <span className="btn btn-outline btn-sm">Add to Trip</span>
        </div>
      </div>
    </div>
  );
}

export function DestinationPreview({ f }) {
  return (
    <div className={`dest-card ${f.image ? "" : "is-empty"}`} style={{ width: "100%" }}>
      {f.image ? <Img src={f.image} alt="" /> : <div className="dest-empty"><i className="fa-regular fa-image"></i><span>Add an image to see the card</span></div>}
      <div className="dest-card-overlay">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="badge badge-dark">{f.zone}</span>
          <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span className="pkg-action-pill" style={{ position: "static" }}><i className="fa-solid fa-map-location-dot"></i></span>
            <span className="badge badge-gold">1+ Tours</span>
          </span>
        </div>
        <div><h3>{f.name || "Destination name"}</h3><div className="dest-card-meta">Best: {f.bestTime || "—"} • From {f.avgBudget || "—"}</div></div>
      </div>
    </div>
  );
}

export function PackagePreview({ f }) {
  const price = Number(f.price) || 0;
  const pkg = {
    ...f, id: "preview", title: f.title || "Package title", destinationName: f.destinationName || "Destination", price, oldPrice: Number(f.oldPrice) || price,
    images: lines(f.images), placesCovered: lines(f.placesCovered), availableDates: lines(f.availableDates).length ? lines(f.availableDates) : ["—"],
    durationLabel: `${Number(f.days) || 1} Days / ${Number(f.nights) || 0} Nights`, rating: f.rating || 4.5, reviewCount: f.reviewCount || 0,
    discount: f.discount || (Number(f.oldPrice) > price && price ? `${Math.round(((Number(f.oldPrice) - price) / Number(f.oldPrice)) * 100)}% OFF` : ""),
  };
  return <div style={{ width: "100%" }}><PackageCard pkg={pkg} /></div>;
}
