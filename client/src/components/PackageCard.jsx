import { Link } from "react-router-dom";
import Img from "./Img.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatINR } from "../utils.js";
import { MapModalBody, pkgMap } from "./MapModal.jsx";

export default function PackageCard({ pkg }) {
  const { wishlist, toggleWishlist, compareIds, toggleCompare, openModal } = useApp();
  const isSaved = wishlist.includes(pkg.id);
  const isCompared = compareIds.includes(pkg.id);
  return (
    <article className="pkg-card">
      <div className="pkg-media">
        <Link to={`/packages/${pkg.id}`}><Img src={pkg.images[0]} alt={pkg.title} loading="lazy" /></Link>
        <div className="pkg-media-top">
          <span className="badge badge-dark">{pkg.category} • {pkg.scope}</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="pkg-action-pill" onClick={() => openModal(<MapModalBody {...pkgMap(pkg)} />)} title="View on map" aria-label={`View ${pkg.destinationName} on map`}>
              <i className="fa-solid fa-map-location-dot"></i>
            </button>
            <button className={`pkg-action-pill ${isCompared ? "saved" : ""}`} onClick={() => toggleCompare(pkg.id)} title={isCompared ? "In comparison" : "Compare package"} aria-label={`Compare ${pkg.title}`}>
              <i className="fa-solid fa-code-compare"></i>
            </button>
            <button className={`pkg-action-pill ${isSaved ? "saved" : ""}`} onClick={() => toggleWishlist(pkg.id)} title="Save to wishlist" aria-label={`Save ${pkg.title}`}>
              <i className={`${isSaved ? "fa-solid" : "fa-regular"} fa-heart`}></i>
            </button>
          </div>
        </div>
        <div className="pkg-media-bottom">
          <span className="badge badge-gold">{pkg.discount}</span>
          <span className="badge badge-dark"><i className="fa-solid fa-star" style={{ color: "var(--accent-gold)" }}></i> {pkg.rating} ({pkg.reviewCount})</span>
        </div>
      </div>
      <div className="pkg-body">
        <div className="pkg-route">
          <button type="button" className="pkg-map-link" onClick={() => openModal(<MapModalBody {...pkgMap(pkg)} />)} title="View on map"><i className="fa-solid fa-location-dot"></i> {pkg.destinationName} <small>· View map</small></button>
          <span><i className="fa-regular fa-clock"></i> {pkg.durationLabel}</span>
        </div>
        <h3 className="pkg-title"><Link to={`/packages/${pkg.id}`}>{pkg.title}</Link></h3>
        <div className="pkg-inclusions-row">
          <span className="pkg-chip">{pkg.hotelStars}★ Stays</span>
          <span className="pkg-chip">Transfers</span>
          <span className="pkg-chip">Sightseeing</span>
          <span className="pkg-chip">{pkg.placesCovered.length} Cities</span>
        </div>
        <div className="pkg-dates">
          <span><i className="fa-regular fa-calendar"></i> Next dates:</span>
          <strong>{pkg.availableDates.slice(0, 2).join(" • ")}</strong>
        </div>
        <div className="pkg-footer">
          <div>
            <div className="pkg-price-old">{formatINR(pkg.oldPrice)}</div>
            <div className="pkg-price">{formatINR(pkg.price)}</div>
            <div className="pkg-price-unit">per person (twin sharing)</div>
          </div>
          <div className="pkg-cta-group">
            <Link to={`/packages/${pkg.id}`} className="btn btn-outline btn-sm">View Details</Link>
            <Link to={`/checkout?pkg=${pkg.id}`} className="btn btn-primary btn-sm">Book Now</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
