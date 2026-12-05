import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import Img from "../components/Img.jsx";
import { formatINR, TIER_LABEL } from "../utils.js";
import { MapModalBody, pkgMap } from "../components/MapModal.jsx";

function Gallery({ pkg, start }) {
  const { closeModal } = useApp();
  const [main, setMain] = useState(start);
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h3>{pkg.title} — Photo Gallery</h3>
        <button className="icon-btn" onClick={closeModal}><i className="fa-solid fa-xmark"></i></button>
      </div>
      <Img src={pkg.images[main]} alt={pkg.title} style={{ width: "100%", maxHeight: 420, borderRadius: 14, marginBottom: 12 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10 }}>
        {pkg.images.map((src, i) => (
          <Img key={i} src={src} alt={`Gallery thumb ${i + 1}`} onClick={() => setMain(i)} style={{ height: 75, width: "100%", borderRadius: 8, cursor: "pointer", border: `2px solid ${i === main ? "var(--accent-coral)" : "transparent"}` }} />
        ))}
      </div>
    </>
  );
}

function Stepper({ value, set, min, max }) {
  return (
    <div className="stepper-control">
      <button type="button" className="stepper-btn" onClick={() => set(Math.max(min, value - 1))}>−</button>
      <strong>{value}</strong>
      <button type="button" className="stepper-btn" onClick={() => set(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

const SMALL = { fontSize: 11.5, color: "var(--text-muted)", display: "block" };

export default function PackageDetails() {
  const { id } = useParams();
  const { packages, wishlist, toggleWishlist, openModal } = useApp();
  const pkg = packages.find((p) => p.id === id);
  const [tier, setTier] = useState("standard");
  const [date, setDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [open, setOpen] = useState(new Set([0]));

  useEffect(() => {
    if (!pkg) return;
    document.title = `${pkg.title} | SmartFareHub`;
    setDate(pkg.availableDates[0]);
    setTier("standard");
    setAdults(2);
    setChildren(0);
    setOpen(new Set([0]));
  }, [pkg?.id]); // eslint-disable-line

  if (!pkg) {
    return (
      <section className="section"><div className="container" style={{ textAlign: "center" }}>
        <h2>Package not found</h2>
        <Link to="/packages" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Packages</Link>
      </div></section>
    );
  }

  const unit = pkg.price + (pkg.hotels[tier]?.delta || 0);
  const total = adults * unit + children * Math.round(unit * 0.65);
  const checkout = `/checkout?pkg=${pkg.id}&tier=${tier}&date=${encodeURIComponent(date)}&adults=${adults}&children=${children}`;
  const saved = wishlist.includes(pkg.id);
  const toggle = (i) => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  return (
    <>
      <main className="section-sm">
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-muted)", marginBottom: 14, flexWrap: "wrap" }}>
            <Link to="/">Home</Link> <span>›</span> <Link to="/packages">Tour Packages</Link> <span>›</span>
            <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{pkg.destinationName}</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 18, flexWrap: "wrap", marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <span className="badge badge-teal">{pkg.category} Tour</span>
                <span className="badge badge-gold">{pkg.durationLabel}</span>
                <span className="badge badge-coral">{pkg.discount}</span>
              </div>
              <h1 style={{ fontSize: "clamp(1.6rem,3vw,2.35rem)" }}>{pkg.title}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 8, fontSize: 14, color: "var(--text-secondary)" }}>
                <button type="button" className="pkg-map-link" style={{ fontSize: 14 }} onClick={() => openModal(<MapModalBody {...pkgMap(pkg)} />)}><i className="fa-solid fa-location-dot" style={{ color: "var(--accent-primary)" }}></i> {pkg.destinationName} ({pkg.zone}) <small>· View map</small></button>
                <span><i className="fa-solid fa-star" style={{ color: "var(--accent-gold)" }}></i> <strong>{pkg.rating}</strong> ({pkg.reviewCount} verified reviews)</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-outline btn-sm" onClick={() => toggleWishlist(pkg.id)}>
                <i className={`${saved ? "fa-solid" : "fa-regular"} fa-heart`}></i> {saved ? "Saved" : "Save Trip"}
              </button>
              <Link to={`/customize?dest=${pkg.destinationId}`} className="btn btn-secondary btn-sm"><i className="fa-solid fa-wand-magic-sparkles"></i> Customize This Tour</Link>
            </div>
          </div>

          <div className="gallery-grid" style={{ marginBottom: 32 }}>
            <div className="gallery-item gallery-main" onClick={() => openModal(<Gallery pkg={pkg} start={0} />)}>
              <Img src={pkg.images[0]} alt={pkg.title} />
            </div>
            {pkg.images.slice(1, 5).map((img, i) => (
              <div key={i} className="gallery-item" onClick={() => openModal(<Gallery pkg={pkg} start={i + 1} />)}>
                <Img src={img} alt={`${pkg.title} view ${i + 2}`} />
                {i === 3 && <span className="badge badge-dark" style={{ position: "absolute", bottom: 10, right: 10 }}><i className="fa-regular fa-images"></i> View All Photos</span>}
              </div>
            ))}
          </div>

          <div className="layout-sidebar-right">
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <section className="panel-card">
                <h2 style={{ fontSize: 20, marginBottom: 12 }}>Package Overview &amp; Highlights</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginBottom: 18, padding: 14, background: "var(--bg-canvas)", borderRadius: 12 }}>
                  <div><span style={SMALL}>DURATION</span><strong>{pkg.durationLabel}</strong></div>
                  <div><span style={SMALL}>TRAVEL STYLE</span><strong>{pkg.category}</strong></div>
                  <div><span style={SMALL}>STAY RATING</span><strong>{pkg.hotelStars}★ Verified Stays</strong></div>
                  <div><span style={SMALL}>SCOPE</span><strong>{pkg.scope} ({pkg.zone})</strong></div>
                </div>
                <ul style={{ display: "grid", gap: 10 }}>
                  {pkg.highlights.map((h) => (
                    <li key={h} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{ color: "var(--accent-teal)", fontWeight: 800 }}>✦</span><span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="panel-card">
                <h2 style={{ fontSize: 20, marginBottom: 12 }}>Places Covered</h2>
                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  {pkg.placesCovered.map((pl, i) => (
                    <span key={pl} style={{ display: "contents" }}>
                      <span className="badge badge-teal" style={{ padding: "8px 14px", fontSize: 13 }}><i className="fa-solid fa-location-dot"></i> {pl}</span>
                      {i < pkg.placesCovered.length - 1 && <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>→</span>}
                    </span>
                  ))}
                </div>
              </section>

              <section className="panel-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: 20 }}>Detailed Day-Wise Itinerary</h2>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setOpen(new Set(pkg.itinerary.map((_, i) => i)))}>Expand All</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setOpen(new Set())}>Collapse All</button>
                  </div>
                </div>
                {pkg.itinerary.map((item, idx) => (
                  <div key={idx} className={`accordion-item ${open.has(idx) ? "open" : ""}`}>
                    <button type="button" className="accordion-trigger" onClick={() => toggle(idx)}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span className="badge badge-coral">Day {item.day}</span><span>{item.title}</span>
                      </div>
                      <span style={{ fontSize: 18, color: "var(--text-muted)" }}>⌄</span>
                    </button>
                    <div className="accordion-body">
                      <p style={{ marginBottom: 10 }}>{item.details}</p>
                      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12.5, color: "var(--text-muted)" }}>
                        <span><i className="fa-solid fa-bed"></i> <strong>Stay:</strong> {item.stay}</span>
                        <span><i className="fa-solid fa-utensils"></i> <strong>Meals:</strong> {item.meals}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              <section className="panel-card">
                <h2 style={{ fontSize: 20, marginBottom: 6 }}>Hotel Tiers &amp; Transportation</h2>
                <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginBottom: 16 }}>Select your preferred stay category to update package pricing instantly.</p>
                <div className="grid-3" style={{ gap: 12, marginBottom: 18 }}>
                  {["standard", "premium", "luxury"].map((key) => {
                    const h = pkg.hotels[key];
                    return (
                      <div key={key} className={`tier-card ${tier === key ? "active" : ""}`} onClick={() => setTier(key)}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <strong style={{ fontSize: 14 }}>{TIER_LABEL[key]}</strong>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-coral)" }}>{h.delta === 0 ? "Base" : "+" + formatINR(h.delta)}</span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{h.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{h.room} • {h.meals}</div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ padding: 14, borderRadius: 12, background: "var(--bg-soft)", fontSize: 14 }}>
                  <strong><i className="fa-solid fa-car-side" style={{ color: "var(--accent-primary)" }}></i> Included Transportation:</strong> {pkg.transport}
                </div>
              </section>

              <section className="panel-card">
                <h2 style={{ fontSize: 20, marginBottom: 16 }}>Inclusions &amp; Exclusions</h2>
                <div className="grid-2" style={{ gap: 20 }}>
                  <div style={{ background: "var(--accent-teal-soft)", padding: 18, borderRadius: 14 }}>
                    <h3 style={{ fontSize: 16, color: "var(--accent-teal)", marginBottom: 10 }}>✓ What's Included</h3>
                    <ul style={{ display: "grid", gap: 8, fontSize: 13.5 }}>{pkg.inclusions.map((x) => <li key={x}>✓ {x}</li>)}</ul>
                  </div>
                  <div style={{ background: "var(--bg-soft)", padding: 18, borderRadius: 14 }}>
                    <h3 style={{ fontSize: 16, color: "var(--text-secondary)", marginBottom: 10 }}>✕ What's Excluded</h3>
                    <ul style={{ display: "grid", gap: 8, fontSize: 13.5, color: "var(--text-secondary)" }}>{pkg.exclusions.map((x) => <li key={x}>• {x}</li>)}</ul>
                  </div>
                </div>
              </section>

              <section className="panel-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
                  <div>
                    <h2 style={{ fontSize: 20 }}>Verified Customer Reviews</h2>
                    <div style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>★ <strong>{pkg.rating} / 5</strong> across {pkg.reviewCount} travellers</div>
                  </div>
                  <span className="badge badge-teal">100% Verified Bookings</span>
                </div>
                <div style={{ display: "grid", gap: 12 }}>
                  {pkg.reviews.map((r, i) => (
                    <div key={i} style={{ padding: 14, border: "1px solid var(--border-light)", borderRadius: 12, background: "var(--bg-canvas)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <strong>{r.author} <span style={{ fontWeight: 400, color: "var(--text-muted)", fontSize: 12.5 }}>({r.city} • {r.date})</span></strong>
                        <span className="stars">{"★".repeat(Math.round(r.rating))}</span>
                      </div>
                      <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>“{r.comment}”</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="panel-card sticky-aside">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
                <div>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", textDecoration: "line-through" }}>{formatINR(pkg.oldPrice)}</span>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800, color: "var(--bg-dark)" }}>{formatINR(unit)}</div>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>per adult (twin sharing)</span>
                </div>
                <span className="badge badge-gold">{pkg.discount}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 14, borderTop: "1px solid var(--border-light)" }}>
                <div className="form-group">
                  <label className="form-label">Select Available Departure Date</label>
                  <select className="form-control" value={date} onChange={(e) => setDate(e.target.value)}>
                    {pkg.availableDates.map((d) => <option key={d} value={d}>{d} — Guaranteed Departure</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><strong style={{ fontSize: 14 }}>Adults</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>Age 12+ yrs</div></div>
                  <Stepper value={adults} set={setAdults} min={1} max={12} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><strong style={{ fontSize: 14 }}>Children</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>Age 2–11 yrs (35% off)</div></div>
                  <Stepper value={children} set={setChildren} min={0} max={8} />
                </div>
                <div style={{ background: "var(--bg-soft)", padding: 14, borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: 12, color: "var(--text-secondary)", display: "block" }}>Estimated Total</span>
                    <span style={{ fontSize: 11.5, color: "var(--accent-teal)", fontWeight: 600 }}>Pay 20% now to lock price</span>
                  </div>
                  <strong style={{ fontSize: 22, fontFamily: "var(--font-display)", color: "var(--bg-dark)" }}>{formatINR(total)}</strong>
                </div>
                <Link to={checkout} className="btn btn-primary btn-lg btn-block">Book Now →</Link>
                <Link to={`/customize?dest=${pkg.destinationId}`} className="btn btn-outline btn-block"><i className="fa-solid fa-wand-magic-sparkles"></i> Customize This Tour</Link>
                <p style={{ fontSize: 12, textAlign: "center", color: "var(--text-muted)" }}>Free rescheduling up to 7 days before departure • Zero-Cost EMI</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <div className="mobile-sticky-book">
        <div><span style={{ fontSize: 11, color: "var(--text-muted)", display: "block" }}>Total Estimate</span><strong style={{ fontSize: 18 }}>{formatINR(total)}</strong></div>
        <Link to={checkout} className="btn btn-primary">Book Now →</Link>
      </div>
    </>
  );
}
