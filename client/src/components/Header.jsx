import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useApp } from "../context/AppContext.jsx";
import { WishlistModalBody } from "./Overlays.jsx";

const FLIGHTS_URL = "https://book.smartfarehub.com/";
const HOTELS_URL = "https://book.smartfarehub.com/?Flag=Hotel";

export default function Header() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { user, isLoggedIn, openAuth, logout } = useAuth();
  const { wishlist, openModal, showToast, catalog } = useApp();
  const topPromo = catalog?.promos?.[0];
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const scope = new URLSearchParams(search).get("scope") || "";

  useEffect(() => { setDrawer(false); setMenu(false); }, [pathname, search]);
  useEffect(() => {
    const onDoc = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const onPackages = pathname === "/packages";
  const isDomestic = onPackages && scope === "Domestic";
  const isIntl = onPackages && scope === "International";
  const isAllPkgs = onPackages && !scope;
  const cls = (a) => `nav-link ${a ? "active" : ""}`;

  const doLogout = () => {
    logout();
    setMenu(false);
    showToast("You have been logged out.", "success");
    navigate("/");
  };

  const isAdmin = user?.role === "admin";
  const initials = user ? user.fullName.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase() : "";

  return (
    <>
      <div className="top-strip">
        <div className="container top-strip-inner">
          <div className="top-strip-promo">
            {topPromo ? (
              <>
                <span><i className="fa-solid fa-tag" style={{ color: "var(--accent-gold)" }}></i> Use code</span>
                <button className="promo-code-chip" onClick={() => { navigator.clipboard?.writeText(topPromo.code).catch(() => {}); showToast(`Promo code ${topPromo.code} copied! Apply it at Checkout.`, "success"); }}>{topPromo.code}</button>
                <span>{topPromo.label} • Free 7-day rescheduling</span>
              </>
            ) : <span><i className="fa-solid fa-tag" style={{ color: "var(--accent-gold)" }}></i> Free 7-day rescheduling on all curated tours</span>}
          </div>
          <div className="top-strip-links">
            <Link to="/customize">Trip Concierge</Link>
            {isLoggedIn && <Link to="/dashboard">Manage Bookings</Link>}
            <span><i className="fa-solid fa-phone"></i> 24×7 Support: 1800-209-7627</span>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-logo" aria-label="SmartFareHub Home">
            <img src="/logo.png" alt="SmartFareHub — Travel Management & Booking Platform" className="brand-logo-img" />
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href={FLIGHTS_URL} target="_blank" rel="noopener noreferrer" className="nav-link">Flights</a>
            <a href={HOTELS_URL} target="_blank" rel="noopener noreferrer" className="nav-link">Hotels</a>
            <Link to="/packages?scope=Domestic" className={cls(isDomestic)}>Domestic</Link>
            <Link to="/packages?scope=International" className={cls(isIntl)}>International</Link>
            <NavLink to="/destinations" className={({ isActive }) => cls(isActive)}>Destinations</NavLink>
            <Link to="/packages" className={cls(isAllPkgs)}>Tour Packages</Link>
            <NavLink to="/customize" className={({ isActive }) => cls(isActive)}>Plan Custom Trip</NavLink>
            {isLoggedIn && !isAdmin && <NavLink to="/dashboard" className={({ isActive }) => cls(isActive)}>My Trips</NavLink>}
          </nav>

          <div className="header-actions">
            {isLoggedIn && !isAdmin && (
              <button className="icon-btn" onClick={() => openModal(<WishlistModalBody />)} title="Saved Trips" aria-label="Saved Trips">
                <i className="fa-regular fa-heart"></i>
                <span className="count-dot">{wishlist.length}</span>
              </button>
            )}

            <div className="user-menu-wrap" ref={menuRef}>
              {isLoggedIn ? (
                <button className="icon-btn" onClick={() => setMenu((m) => !m)} title="My Account" aria-label="My Account" aria-expanded={menu}>
                  <span className="user-avatar">{initials}</span>
                </button>
              ) : (
                <button className="icon-btn" onClick={() => openAuth("login")} title="Log in / Sign up" aria-label="Log in or sign up">
                  <i className="fa-regular fa-user"></i>
                </button>
              )}
              {isLoggedIn && menu && (
                <div className="user-menu">
                  <div className="user-menu-head"><strong>{user.fullName}</strong><span>{user.email}</span></div>
                  {isAdmin ? (
                    <Link to="/admin"><i className="fa-solid fa-gauge-high fa-fw"></i> Admin Dashboard</Link>
                  ) : (
                    <>
                      <Link to="/dashboard#upcoming"><i className="fa-solid fa-briefcase fa-fw"></i> My Trips</Link>
                      <button className="um-item" onClick={() => { setMenu(false); openModal(<WishlistModalBody />); }}><i className="fa-regular fa-heart fa-fw"></i> Saved Trips ({wishlist.length})</button>
                      <Link to="/dashboard#profile"><i className="fa-regular fa-user fa-fw"></i> My Profile</Link>
                      <Link to="/dashboard#payments"><i className="fa-regular fa-credit-card fa-fw"></i> Payments</Link>
                    </>
                  )}
                  <button className="um-item" onClick={doLogout}><i className="fa-solid fa-right-from-bracket fa-fw"></i> Log Out</button>
                </div>
              )}
            </div>

            <button className="icon-btn hamburger-btn" onClick={() => setDrawer(true)} aria-label="Open menu"><i className="fa-solid fa-bars"></i></button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer-backdrop ${drawer ? "open" : ""}`} onClick={() => setDrawer(false)}></div>
      <aside className={`mobile-drawer ${drawer ? "open" : ""}`} aria-label="Mobile Navigation">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 14, borderBottom: "1px solid var(--border-light)" }}>
          <img src="/logo.png" alt="SmartFareHub" style={{ height: 36, width: "auto", objectFit: "contain" }} />
          <button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close menu"><i className="fa-solid fa-xmark"></i></button>
        </div>
        <nav className="mobile-drawer-nav">
          <a href={FLIGHTS_URL} target="_blank" rel="noopener noreferrer"><span><i className="fa-solid fa-plane-departure fa-fw"></i> Flights</span> <span><i className="fa-solid fa-arrow-up-right-from-square"></i></span></a>
          <a href={HOTELS_URL} target="_blank" rel="noopener noreferrer"><span><i className="fa-solid fa-hotel fa-fw"></i> Hotels</span> <span><i className="fa-solid fa-arrow-up-right-from-square"></i></span></a>
          <Link to="/packages?scope=Domestic" className={isDomestic ? "active" : ""}><span><i className="fa-solid fa-landmark-dome fa-fw"></i> Domestic</span> <span><i className="fa-solid fa-chevron-right"></i></span></Link>
          <Link to="/packages?scope=International" className={isIntl ? "active" : ""}><span><i className="fa-solid fa-earth-americas fa-fw"></i> International</span> <span><i className="fa-solid fa-chevron-right"></i></span></Link>
          <Link to="/destinations" className={pathname === "/destinations" ? "active" : ""}><span><i className="fa-solid fa-map-location-dot fa-fw"></i> Destinations</span> <span><i className="fa-solid fa-chevron-right"></i></span></Link>
          <Link to="/packages" className={isAllPkgs ? "active" : ""}><span><i className="fa-solid fa-suitcase-rolling fa-fw"></i> Tour Packages</span> <span><i className="fa-solid fa-chevron-right"></i></span></Link>
          {isLoggedIn && !isAdmin && <Link to="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><span><i className="fa-solid fa-briefcase fa-fw"></i> My Trips</span> <span><i className="fa-solid fa-chevron-right"></i></span></Link>}
          {isLoggedIn && !isAdmin && <button style={{ textAlign: "left" }} onClick={() => { setDrawer(false); openModal(<WishlistModalBody />); }}><span><i className="fa-regular fa-heart fa-fw"></i> Saved Trips ({wishlist.length})</span></button>}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 20, borderTop: "1px solid var(--border-light)" }}>
          {isLoggedIn ? (
            <>
              <div style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 8 }}>Signed in as <strong>{user.fullName}</strong></div>
              <Link to="/customize" className="btn btn-primary btn-block" style={{ marginBottom: 8 }}>Plan Custom Trip</Link>
              <button className="btn btn-outline btn-block" onClick={() => { setDrawer(false); doLogout(); }}>Log Out</button>
            </>
          ) : (
            <>
              <Link to="/customize" className="btn btn-primary btn-block" style={{ marginBottom: 8 }}>Plan Custom Trip</Link>
              <button className="btn btn-outline btn-block" onClick={() => { setDrawer(false); openAuth("login"); }}>Log In / Sign Up</button>
            </>
          )}
        </div>
      </aside>

      <nav className="mobile-bottom-nav" aria-label="Mobile Quick Bar">
        <a href={FLIGHTS_URL} target="_blank" rel="noopener noreferrer"><i className="fa-solid fa-plane-departure"></i><span>Flights</span></a>
        <a href={HOTELS_URL} target="_blank" rel="noopener noreferrer"><i className="fa-solid fa-hotel"></i><span>Hotels</span></a>
        <Link to="/destinations" className={pathname === "/destinations" ? "active" : ""}><i className="fa-solid fa-compass"></i><span>Explore</span></Link>
        <Link to="/packages" className={pathname === "/packages" ? "active" : ""}><i className="fa-solid fa-suitcase-rolling"></i><span>Packages</span></Link>
        {isLoggedIn
          ? isAdmin ? <Link to="/admin" className={pathname.startsWith("/admin") ? "active" : ""}><i className="fa-solid fa-gauge-high"></i><span>Admin</span></Link> : <Link to="/dashboard" className={pathname === "/dashboard" ? "active" : ""}><i className="fa-solid fa-briefcase"></i><span>My Trips</span></Link>
          : <a href="#login" onClick={(e) => { e.preventDefault(); openAuth("login"); }}><i className="fa-regular fa-user"></i><span>Log In</span></a>}
      </nav>
    </>
  );
}
