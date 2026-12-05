import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useApp } from "../context/AppContext.jsx";
import Img from "../components/Img.jsx";
import { formatINR } from "../utils.js";

const TABS = ["upcoming", "bookings", "history", "custom", "payments", "profile"];

function Voucher({ b }) {
  const { closeModal } = useApp();
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div><span className="badge badge-teal">{b.status}</span><h3 style={{ marginTop: 6 }}>Travel Voucher • {b.bookingId}</h3></div>
        <button className="icon-btn" onClick={closeModal}><i className="fa-solid fa-xmark"></i></button>
      </div>
      <div style={{ padding: 16, background: "var(--bg-canvas)", borderRadius: 14, display: "grid", gap: 8, fontSize: 14 }}>
        <div><strong>Tour Package:</strong> {b.title}</div>
        <div><strong>Destination:</strong> {b.destination}</div>
        <div><strong>Departure Date:</strong> {b.travelDate} ({b.duration})</div>
        <div><strong>Travellers:</strong> {b.adults} Adult(s){b.children ? `, ${b.children} Child(ren)` : ""}</div>
        <div><strong>Stay Tier:</strong> {b.tier}</div>
        <div><strong>Payment Method:</strong> {b.paymentMethod}</div>
        <div><strong>Amount Paid:</strong> {formatINR(b.totalPaid)}</div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }} className="no-print">
        <Link to={`/packages/${b.pkgId}`} onClick={closeModal} className="btn btn-outline btn-sm">View Itinerary</Link>
        <button className="btn btn-primary btn-sm" onClick={() => window.print()}><i className="fa-solid fa-print"></i> Print Voucher</button>
      </div>
    </>
  );
}

function BookingCard({ b, isHistory }) {
  const { openModal, showToast } = useApp();
  const cls = b.status === "Confirmed" ? "badge-teal" : b.status === "Completed" ? "badge-dark" : "badge-gold";
  return (
    <article className="panel-card" style={{ padding: 18, display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
      <Img src={b.image} alt={b.title} style={{ width: 150, height: 112, borderRadius: 14, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          <span className={`badge ${cls}`}>{b.status}</span>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-muted)" }}>{b.bookingId}</span>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>• Booked {b.bookedOn}</span>
        </div>
        <h3 style={{ fontSize: 17, marginBottom: 4 }}>{b.title}</h3>
        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
          <i className="fa-regular fa-calendar"></i> <strong>{b.travelDate}</strong> • {b.duration} • {b.adults} Adult(s){b.children ? `, ${b.children} Child(ren)` : ""} • {b.tier}
        </div>
      </div>
      <div style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <div><span style={{ fontSize: 11.5, color: "var(--text-muted)", display: "block" }}>Paid ({b.paymentMethod})</span><strong style={{ fontSize: 19 }}>{formatINR(b.totalPaid)}</strong></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-outline btn-sm" onClick={() => openModal(<Voucher b={b} />)}>View Voucher</button>
          {isHistory
            ? <Link to={`/checkout?pkg=${b.pkgId}`} className="btn btn-primary btn-sm">Book Again</Link>
            : <button className="btn btn-ghost btn-sm" onClick={() => showToast(`Reschedule concierge request raised for ${b.bookingId}.`, "success")}>Reschedule</button>}
        </div>
      </div>
    </article>
  );
}

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useApp();
  const [f, setF] = useState({ fullName: user.fullName, email: user.email, phone: user.phone || "", city: user.city || "", passport: user.passport || "", preference: user.preference || "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await updateProfile(f); showToast("Traveller profile updated!", "success"); }
    catch (err) { showToast(err.message, "warn"); }
    finally { setBusy(false); }
  };
  return (
    <div className="panel-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div><h2>My Traveller Profile</h2><p style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>Changes auto-fill your future checkouts &amp; custom requests.</p></div>
        <span className="badge badge-teal">KYC Verified</span>
      </div>
      <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
        <div className="grid-2" style={{ gap: 14 }}>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={f.fullName} onChange={set("fullName")} required /></div>
          <div className="form-group"><label className="form-label">Email Address</label><input type="email" className="form-control" value={f.email} onChange={set("email")} required /></div>
          <div className="form-group"><label className="form-label">Phone Number</label><input type="tel" className="form-control" value={f.phone} onChange={set("phone")} /></div>
          <div className="form-group"><label className="form-label">Home City</label><input className="form-control" value={f.city} onChange={set("city")} /></div>
          <div className="form-group"><label className="form-label">Passport Details</label><input className="form-control" value={f.passport} onChange={set("passport")} /></div>
          <div className="form-group"><label className="form-label">Travel &amp; Dietary Preferences</label><input className="form-control" value={f.preference} onChange={set("preference")} /></div>
        </div>
        <div><button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save Profile Changes"}</button></div>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { hash } = useLocation();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(() => { const h = hash.slice(1); return h === "custom-requests" ? "custom" : TABS.includes(h) ? h : "upcoming"; });

  useEffect(() => {
    const h = hash.slice(1);
    if (h === "custom-requests") setTab("custom");
    else if (TABS.includes(h)) setTab(h);
  }, [hash]);

  useEffect(() => {
    api.get("/me/dashboard").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <section className="section"><div className="container"><div className="panel-card"><p>{error}</p></div></div></section>;
  if (!data) return <section className="section"><div className="container"><p>Loading your trips…</p></div></section>;

  const upcoming = data.bookings.filter((b) => b.type === "upcoming");
  const history = data.bookings.filter((b) => b.type === "history");
  const nav = [
    ["upcoming", "fa-solid fa-plane-departure", "Upcoming Trips", upcoming.length, "badge-teal"],
    ["bookings", "fa-solid fa-suitcase-rolling", "My Bookings", data.bookings.length, "badge-gold"],
    ["history", "fa-solid fa-clock-rotate-left", "Booking History", history.length, ""],
    ["custom", "fa-solid fa-wand-magic-sparkles", "Custom Trip Requests", data.customRequests.length, "badge-coral"],
    ["payments", "fa-regular fa-credit-card", "Payment Details", null],
    ["profile", "fa-regular fa-user", "My Profile", null],
  ];

  return (
    <>
      <section className="page-banner" style={{ padding: "32px 0" }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div>
            <div className="breadcrumb"><Link to="/">Home</Link> <span>›</span> <span>My Trips</span></div>
            <h1>Welcome back, {user.fullName}</h1>
            <p>Manage your upcoming trips, booking history, payment receipts, profile preferences, and bespoke tour quotes.</p>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ background: "rgba(255,255,255,0.8)", border: "1px solid #DCE4EF", borderRadius: 14, padding: "12px 18px" }}>
              <span style={{ fontSize: 11, textTransform: "uppercase", color: "#C2410C", fontWeight: 700, display: "block" }}>SmartMiles Balance</span>
              <strong style={{ fontSize: 22 }}>{(user.smartMiles || 0).toLocaleString("en-IN")} pts</strong>
            </div>
            <Link to="/customize" className="btn btn-primary">+ Plan New Trip</Link>
          </div>
        </div>
      </section>

      <main className="section-sm">
        <div className="container">
          <div className="layout-sidebar-left">
            <aside className="panel-card sticky-aside" style={{ padding: 14 }}>
              <nav className="dash-nav">
                {nav.map(([k, ic, label, n, bc]) => (
                  <button key={k} className={`dash-tab-btn ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                    <span><i className={`${ic} fa-fw`}></i> {label}</span>
                    {n !== null && <span className={`badge ${bc}`} style={bc ? undefined : { background: "var(--bg-muted)" }}>{n}</span>}
                  </button>
                ))}
              </nav>
            </aside>

            <div>
              {tab === "upcoming" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
                    <h2>Upcoming Trips ({upcoming.length})</h2><Link to="/packages" className="btn btn-outline btn-sm">Explore More Packages</Link>
                  </div>
                  <div style={{ display: "grid", gap: 16 }}>
                    {upcoming.length ? upcoming.map((b) => <BookingCard key={b.bookingId} b={b} />) : <div className="panel-card"><p>No upcoming trips yet. Ready for your next escape?</p></div>}
                  </div>
                </>
              )}
              {tab === "bookings" && (
                <>
                  <h2 style={{ marginBottom: 16 }}>All Bookings ({data.bookings.length})</h2>
                  <div style={{ display: "grid", gap: 16 }}>
                    {data.bookings.length ? data.bookings.map((b) => <BookingCard key={b.bookingId} b={b} isHistory={b.type === "history"} />) : <div className="panel-card"><p>You haven't made any bookings yet.</p></div>}
                  </div>
                </>
              )}
              {tab === "history" && (
                <>
                  <h2 style={{ marginBottom: 16 }}>Booking History ({history.length})</h2>
                  <div style={{ display: "grid", gap: 16 }}>
                    {history.length ? history.map((b) => <BookingCard key={b.bookingId} b={b} isHistory />) : <div className="panel-card"><p>No past completed trips recorded yet.</p></div>}
                  </div>
                </>
              )}
              {tab === "custom" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
                    <h2>Custom Trip Requests ({data.customRequests.length})</h2><Link to="/customize" className="btn btn-primary btn-sm">+ New Custom Request</Link>
                  </div>
                  <div style={{ display: "grid", gap: 16 }}>
                    {!data.customRequests.length && <div className="panel-card"><p>No custom trip requests yet.</p></div>}
                    {data.customRequests.map((r) => (
                      <article key={r.requestId} className="panel-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                          <div>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                              <span className={`badge ${r.status === "Quote Ready" ? "badge-teal" : "badge-gold"}`}>{r.status}</span>
                              <strong style={{ fontSize: 13, color: "var(--text-muted)" }}>{r.requestId}</strong>
                            </div>
                            <h3 style={{ fontSize: 19 }}>{r.destination} — {r.nights} Nights Custom Itinerary</h3>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <span style={{ fontSize: 12, color: "var(--text-muted)", display: "block" }}>Estimated Budget</span>
                            <strong style={{ fontSize: 21, color: "var(--bg-dark)" }}>{formatINR(r.estimatedCost)}</strong>
                          </div>
                        </div>
                        <div className="grid-3" style={{ gap: 10, padding: 12, background: "var(--bg-canvas)", borderRadius: 12, fontSize: 13, marginBottom: 12 }}>
                          <div><strong>Start Date:</strong> {r.startDate}</div>
                          <div><strong>Guests:</strong> {r.adults} Adults{r.children ? `, ${r.children} Children` : ""}</div>
                          <div><strong>Advisor:</strong> {r.advisor}</div>
                          <div><strong>Stay:</strong> {r.hotelPref}</div>
                          <div><strong>Transport:</strong> {r.transportPref}</div>
                          <div><strong>Submitted:</strong> {r.submittedOn}</div>
                        </div>
                        {r.activities?.length > 0 && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>{r.activities.map((a) => <span key={a} className="pkg-chip">✦ {a}</span>)}</div>
                        )}
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                          <Link to="/customize" className="btn btn-outline btn-sm">Modify Preferences</Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
              {tab === "payments" && (
                <>
                  <h2 style={{ marginBottom: 16 }}>Payment Details &amp; Transaction History</h2>
                  <div className="panel-card data-table-wrap">
                    <h3 style={{ fontSize: 17, marginBottom: 14 }}>Recent Transactions</h3>
                    {data.payments.length ? (
                      <table className="data-table">
                        <thead><tr><th>Transaction ID</th><th>Date</th><th>Booking Ref</th><th>Payment Method</th><th>Amount</th><th>Status</th></tr></thead>
                        <tbody>
                          {data.payments.map((p) => (
                            <tr key={p.txnId}>
                              <td><strong>{p.txnId}</strong></td><td>{p.date}</td><td>{p.bookingId}</td><td>{p.method}</td>
                              <td><strong>{formatINR(p.amount)}</strong></td><td><span className="badge badge-teal">{p.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <p>No transactions yet.</p>}
                  </div>
                </>
              )}
              {tab === "profile" && <ProfileForm />}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
