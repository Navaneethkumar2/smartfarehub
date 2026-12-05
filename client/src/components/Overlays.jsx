import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import Img from "./Img.jsx";
import { formatINR } from "../utils.js";

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span style={{ color: "var(--accent-gold)" }}>
            <i className={t.type === "success" ? "fa-solid fa-circle-check" : t.type === "warn" ? "fa-solid fa-circle-exclamation" : "fa-solid fa-star"}></i>
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function GlobalModal() {
  const { modal, closeModal } = useApp();
  return (
    <div className={`modal-backdrop ${modal ? "open" : ""}`} onClick={(e) => e.target === e.currentTarget && closeModal()}>
      <div className="modal-dialog">{modal}</div>
    </div>
  );
}

export function CompareModalBody() {
  const { packages, compareIds, closeModal } = useApp();
  const pkgs = compareIds.map((id) => packages.find((p) => p.id === id)).filter(Boolean);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3>Compare Tour Packages</h3>
        <button className="icon-btn" onClick={closeModal}><i className="fa-solid fa-xmark"></i></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${pkgs.length},minmax(210px,1fr))`, gap: 16, overflowX: "auto" }}>
        {pkgs.map((p) => (
          <div key={p.id} style={{ border: "1px solid var(--border-light)", borderRadius: "var(--radius-md)", padding: 16, background: "var(--bg-canvas)" }}>
            <Img src={p.images[0]} alt={p.title} style={{ height: 120, width: "100%", borderRadius: 10, marginBottom: 10 }} />
            <h4 style={{ fontSize: 15, marginBottom: 6 }}>{p.title}</h4>
            <div style={{ fontSize: 19, fontWeight: 800, color: "var(--accent-coral)", marginBottom: 10 }}>{formatINR(p.price)}</div>
            <div style={{ fontSize: 13, display: "flex", flexDirection: "column", gap: 6, color: "var(--text-secondary)" }}>
              <div><strong>Duration:</strong> {p.durationLabel}</div>
              <div><strong>Category:</strong> {p.category}</div>
              <div><strong>Stay Rating:</strong> {p.hotelStars}★ Hotels</div>
              <div><strong>Rating:</strong> ★ {p.rating} ({p.reviewCount})</div>
              <div><strong>Places:</strong> {p.placesCovered.join(", ")}</div>
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
              <Link to={`/packages/${p.id}`} onClick={closeModal} className="btn btn-outline btn-sm" style={{ flex: 1 }}>Details</Link>
              <Link to={`/checkout?pkg=${p.id}`} onClick={closeModal} className="btn btn-primary btn-sm" style={{ flex: 1 }}>Book</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function CompareTray() {
  const { compareIds, clearCompare, openModal } = useApp();
  return (
    <div className={`compare-tray ${compareIds.length ? "visible" : ""}`}>
      {compareIds.length > 0 && (
        <>
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            <i className="fa-solid fa-code-compare"></i> {compareIds.length} Package{compareIds.length > 1 ? "s" : ""} selected
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => openModal(<CompareModalBody />)}>Compare Now</button>
          <button className="btn btn-ghost btn-sm" style={{ color: "#fff" }} onClick={clearCompare}>Clear</button>
        </>
      )}
    </div>
  );
}

export function WishlistModalBody() {
  const { packages, wishlist, closeModal } = useApp();
  const pkgs = wishlist.map((id) => packages.find((p) => p.id === id)).filter(Boolean);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3>Saved Trips ({pkgs.length})</h3>
        <button className="icon-btn" onClick={closeModal}><i className="fa-solid fa-xmark"></i></button>
      </div>
      {pkgs.length ? pkgs.map((p) => (
        <div key={p.id} style={{ display: "flex", gap: 14, alignItems: "center", padding: 12, border: "1px solid var(--border-light)", borderRadius: 12, marginBottom: 10 }}>
          <Img src={p.images[0]} alt={p.title} style={{ width: 78, height: 62, borderRadius: 8, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{p.title}</div>
            <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{p.durationLabel} • {formatINR(p.price)}</div>
          </div>
          <Link to={`/packages/${p.id}`} onClick={closeModal} className="btn btn-primary btn-sm">View</Link>
        </div>
      )) : <p style={{ color: "var(--text-secondary)", padding: "16px 0" }}>You haven't saved any packages yet. Tap the heart icon on any tour card to save it here.</p>}
    </>
  );
}
