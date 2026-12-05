import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-footer-pill" aria-label="SmartFareHub Home">
              <img src="/logo.png" alt="SmartFareHub — Travel Management & Booking Platform" style={{ height: 44, width: "auto", objectFit: "contain" }} />
            </Link>
            <p style={{ fontSize: 13.5, lineHeight: 1.6, maxWidth: 340 }}>
              Your end-to-end Travel Management &amp; Booking Platform for curated domestic escapes, international holidays, adventure expeditions, and tailor-made itineraries.
            </p>
          </div>
          <div>
            <div className="footer-heading">Explore India</div>
            <div className="footer-links">
              <Link to="/destinations?zone=North India">North India Tours</Link>
              <Link to="/destinations?zone=South India">South India Tours</Link>
              <Link to="/destinations?zone=East India">East &amp; Northeast India</Link>
              <Link to="/destinations?zone=West India">West India &amp; Goa</Link>
            </div>
          </div>
          <div>
            <div className="footer-heading">Travel Platform</div>
            <div className="footer-links">
              <Link to="/packages">All Tour Packages</Link>
              <Link to="/packages?scope=International">International Holidays</Link>
              <Link to="/destinations">All Destinations</Link>
              <Link to="/customize">Plan Your Custom Trip</Link>
            </div>
          </div>
          <div>
            <div className="footer-heading">Traveler Concierge</div>
            <div className="footer-links">
              <span><i className="fa-solid fa-phone fa-fw"></i> +91 1800-209-7627 (Toll Free)</span>
              <span><i className="fa-regular fa-envelope fa-fw"></i> concierge@smartfarehub.com</span>
              <span><i className="fa-solid fa-globe fa-fw"></i> smartfarehub.com</span>
            </div>
          </div>
        </div>

        <div className="footer-trust-band">
          <div className="footer-trust-grid">
            <div className="footer-trust-col">
              <div className="footer-trust-title">Certified by PCI DSS</div>
              <div className="footer-trust-badges"><span className="trust-seal"><i className="fa-solid fa-shield-halved"></i> PCI DSS</span></div>
            </div>
            <div className="footer-trust-col">
              <div className="footer-trust-title">VeriSign Secure</div>
              <div className="footer-trust-badges"><span className="trust-seal"><i className="fa-solid fa-circle-check" style={{ color: "var(--accent-green)" }}></i> VeriSign SSL</span></div>
            </div>
            <div className="footer-trust-col">
              <div className="footer-trust-title">We accept (more)</div>
              <div className="footer-trust-badges">
                <span className="pay-brand-chip" title="Visa"><i className="fa-brands fa-cc-visa"></i></span>
                <span className="pay-brand-chip" title="Mastercard"><i className="fa-brands fa-cc-mastercard"></i></span>
                <span className="pay-brand-chip" title="American Express"><i className="fa-brands fa-cc-amex"></i></span>
                <span className="trust-seal">UPI</span>
              </div>
            </div>
            <div className="footer-trust-col">
              <div className="footer-trust-title">Members of</div>
              <div className="footer-trust-badges"><span className="trust-seal"><i className="fa-solid fa-globe"></i> IATA</span></div>
            </div>
            <div className="footer-trust-col">
              <div className="footer-trust-title">Awards</div>
              <div className="footer-trust-badges">
                <span className="award-seal"><i className="fa-solid fa-award"></i>Superbrand</span>
                <span className="award-seal"><i className="fa-solid fa-trophy"></i>Travel Gold</span>
                <span className="award-seal"><i className="fa-solid fa-medal"></i>Best OTA</span>
                <span className="award-seal"><i className="fa-solid fa-star"></i>4.9★</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="footer-bottom"><span>© 2026 SmartFareHub. All rights reserved.</span></div>
      </div>
    </footer>
  );
}
