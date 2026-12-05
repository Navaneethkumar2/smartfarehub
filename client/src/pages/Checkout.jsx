import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useApp } from "../context/AppContext.jsx";
import Img from "../components/Img.jsx";
import { formatINR, TIER_LABEL } from "../utils.js";

const PANEL = { padding: 16, background: "var(--bg-canvas)", borderRadius: 12, border: "1px solid var(--border-light)" };
const H2 = { fontSize: 19, marginBottom: 14 };

function Stepper({ value, set, min, max }) {
  return (
    <div className="stepper-control">
      <button type="button" className="stepper-btn" onClick={() => set(Math.max(min, value - 1))}>−</button>
      <strong>{value}</strong>
      <button type="button" className="stepper-btn" onClick={() => set(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

const SumRow = ({ label, value, color }) => (
  <div style={{ display: "flex", justifyContent: "space-between", color }}>
    <span style={{ color: color || "var(--text-secondary)" }}>{label}</span><strong>{value}</strong>
  </div>
);

export default function Checkout() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { packages, showToast, catalog } = useApp();

  const [pkgId, setPkgId] = useState(packages.some((p) => p.id === sp.get("pkg")) ? sp.get("pkg") : packages[0].id);
  const pkg = packages.find((p) => p.id === pkgId);
  const [tier, setTier] = useState(TIER_LABEL[sp.get("tier")] ? sp.get("tier") : "standard");
  const [date, setDate] = useState(sp.get("date") || "");
  const [adults, setAdults] = useState(Number(sp.get("adults")) || 2);
  const [children, setChildren] = useState(Number(sp.get("children")) || 0);
  const [insurance, setInsurance] = useState(true);
  const [paySchedule, setPaySchedule] = useState("full");
  const [payMethod, setPayMethod] = useState("upi");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState("");
  const [contact, setContact] = useState({ email: user.email || "", phone: user.phone || "", city: user.city || "", emergency: "" });
  const [travellers, setTravellers] = useState([]);
  const [totals, setTotals] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  // keep departure date valid for the selected package
  useEffect(() => {
    if (!pkg.availableDates.includes(date)) setDate(pkg.availableDates[0]);
  }, [pkgId]); // eslint-disable-line

  // traveller name rows follow adults / children counts
  useEffect(() => {
    setTravellers((old) => {
      const next = [];
      for (let i = 0; i < adults; i++) next.push(old.find((t) => t.kind === "adult" && t.idx === i) || { kind: "adult", idx: i, name: i === 0 ? user.fullName : "", age: i === 0 ? 31 : 29, extra: i === 1 ? "Female" : "Male" });
      for (let i = 0; i < children; i++) next.push(old.find((t) => t.kind === "child" && t.idx === i) || { kind: "child", idx: i, name: "", age: 7, extra: "With Extra Bed" });
      return next;
    });
  }, [adults, children]); // eslint-disable-line

  const quoteBody = useMemo(() => ({ pkgId, tier, adults, children, insurance, promoCode: promo?.code, paySchedule }), [pkgId, tier, adults, children, insurance, promo, paySchedule]);
  useEffect(() => {
    let live = true;
    api.post("/me/bookings/quote", quoteBody).then((t) => live && setTotals(t)).catch(() => {});
    return () => { live = false; };
  }, [quoteBody]);

  const applyPromo = async (forced) => {
    const code = (typeof forced === "string" ? forced : promoInput).trim().toUpperCase();
    setPromoInput(code);
    try {
      const p = await api.get(`/catalog/promo/${code}`);
      setPromo(p);
      setPromoMsg(`✓ Applied ${p.code}: ${p.label}`);
      showToast(`Promo ${code} applied!`, "success");
    } catch {
      setPromo(null);
      setPromoMsg("This code is invalid or not active.");
      showToast("Invalid or inactive promo code.", "warn");
    }
  };

  const updateTraveller = (i, k, v) => setTravellers((t) => t.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.post("/me/bookings", { pkgId, tier, travelDate: date, adults, children, insurance, promoCode: promo?.code, paySchedule, payMethod, travellers, contact });
      await refreshUser();
      setDone({ ...r, email: contact.email, leadGuest: travellers[0]?.name || "Guest Traveller", pkg });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message, "warn");
    } finally {
      setBusy(false);
    }
  };

  const tierLabel = TIER_LABEL[tier];

  if (done) {
    const t = done.totals;
    return (
      <>
        <Banner />
        <main className="section"><div className="container">
          <div className="checkout-steps">
            <span className="step-pill done">1. Traveller &amp; Contact Details</span>
            <span className="step-pill done">2. Review &amp; Payment Options</span>
            <span className="step-pill active">3. Booking Confirmation</span>
          </div>
          <section className="panel-card" style={{ maxWidth: 860, margin: "0 auto" }}>
            <div style={{ textAlign: "center", paddingBottom: 24, borderBottom: "1px solid var(--border-light)" }}>
              <div style={{ width: 68, height: 68, borderRadius: "50%", background: "var(--accent-teal-soft)", color: "var(--accent-teal)", display: "grid", placeItems: "center", fontSize: 30, margin: "0 auto 14px" }}><i className="fa-solid fa-check"></i></div>
              <span className="badge badge-teal">Booking Confirmed</span>
              <h2 style={{ fontSize: 28, margin: "10px 0 6px" }}>Pack your bags, {done.leadGuest}!</h2>
              <p style={{ color: "var(--text-secondary)" }}>Confirmation &amp; itinerary sent to <strong>{done.email}</strong></p>
            </div>
            <div className="grid-2" style={{ gap: 20, margin: "24px 0" }}>
              <div style={{ padding: 18, background: "var(--bg-canvas)", borderRadius: 14 }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Booking Reference</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "var(--bg-dark)", margin: "4px 0 12px" }}>{done.bookingId}</div>
                <div style={{ fontSize: 13.5, display: "grid", gap: 6 }}>
                  <div><strong>Package:</strong> {done.pkgTitle}</div>
                  <div><strong>Departure:</strong> {done.travelDate} ({done.duration})</div>
                  <div><strong>Guests:</strong> {done.adults} Adult(s){done.children ? `, ${done.children} Child(ren)` : ""}</div>
                  <div><strong>Stay Tier:</strong> {done.tierLabel}</div>
                </div>
              </div>
              <div style={{ padding: 18, background: "var(--bg-canvas)", borderRadius: 14 }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Payment Receipt</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "var(--accent-teal)", margin: "4px 0 12px" }}>{formatINR(t.payable)} Paid</div>
                <div style={{ fontSize: 13.5, display: "grid", gap: 6 }}>
                  <div><strong>Transaction ID:</strong> {done.txnId}</div>
                  <div><strong>Method:</strong> {done.method}</div>
                  <div><strong>Total Value:</strong> {formatINR(t.total)}</div>
                  <div><strong>SmartMiles Earned:</strong> +{done.milesEarned} pts</div>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }} className="no-print">
              <Link to="/dashboard" className="btn btn-primary btn-lg">Manage in My Trips →</Link>
              <button type="button" className="btn btn-outline btn-lg" onClick={() => window.print()}><i className="fa-solid fa-print"></i> Print Voucher</button>
              <Link to="/" className="btn btn-ghost btn-lg">Back to Home</Link>
            </div>
          </section>
        </div></main>
      </>
    );
  }

  return (
    <>
      <Banner />
      <main className="section"><div className="container">
        <div className="checkout-steps">
          <span className="step-pill active">1. Traveller &amp; Contact Details</span>
          <span className="step-pill">2. Review &amp; Payment Options</span>
          <span className="step-pill">3. Booking Confirmation</span>
        </div>

        <div className="layout-sidebar-right">
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <section className="panel-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
                <h2 style={{ fontSize: 19 }}>Travel Date &amp; Party Details</h2>
                <span className="badge badge-teal">Instant Confirmation</span>
              </div>
              <div className="grid-3" style={{ gap: 14 }}>
                <div className="form-group"><label className="form-label">Selected Package</label>
                  <select className="form-control" value={pkgId} onChange={(e) => setPkgId(e.target.value)}>{packages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Departure Date</label>
                  <select className="form-control" value={date} onChange={(e) => setDate(e.target.value)}>{pkg.availableDates.map((d) => <option key={d}>{d}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Stay Tier</label>
                  <select className="form-control" value={tier} onChange={(e) => setTier(e.target.value)}>
                    {Object.entries(TIER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              </div>
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border-light)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}><strong style={{ fontSize: 14 }}>Adults:</strong><Stepper value={adults} set={setAdults} min={1} max={12} /></div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}><strong style={{ fontSize: 14 }}>Children:</strong><Stepper value={children} set={setChildren} min={0} max={8} /></div>
              </div>
            </section>

            <section className="panel-card">
              <h2 style={H2}>Primary Contact Details</h2>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group"><label className="form-label">Confirmation Email</label>
                  <input type="email" className="form-control" required value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">WhatsApp / Mobile Number</label>
                  <input type="tel" className="form-control" required value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Residential City</label>
                  <input className="form-control" required value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Emergency Contact (Optional)</label>
                  <input type="tel" className="form-control" placeholder="+91 98..." value={contact.emergency} onChange={(e) => setContact({ ...contact, emergency: e.target.value })} /></div>
              </div>
            </section>

            <section className="panel-card">
              <h2 style={{ fontSize: 19, marginBottom: 6 }}>Traveller Information</h2>
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>Names must match government photo ID / passport for hotel &amp; flight check-in.</p>
              <div style={{ display: "grid", gap: 14 }}>
                {travellers.map((t, i) => (
                  <div key={`${t.kind}${t.idx}`} style={{ padding: 14, border: "1px solid var(--border-light)", borderRadius: 12, background: "var(--bg-canvas)" }}>
                    <strong style={{ fontSize: 13.5, display: "block", marginBottom: 10 }}>
                      {t.kind === "adult" ? `Adult Traveller ${t.idx + 1}${t.idx === 0 ? " (Lead Guest)" : ""}` : `Child Traveller ${t.idx + 1} (2–11 yrs)`}
                    </strong>
                    <div className="grid-3" style={{ gap: 10 }}>
                      <input className="form-control" placeholder={t.kind === "adult" ? "Full Name" : "Child Full Name"} required value={t.name} onChange={(e) => updateTraveller(i, "name", e.target.value)} />
                      <input type="number" className="form-control" placeholder="Age" required min={t.kind === "adult" ? 12 : 2} max={t.kind === "adult" ? 99 : 11} value={t.age} onChange={(e) => updateTraveller(i, "age", e.target.value)} />
                      <select className="form-control" value={t.extra} onChange={(e) => updateTraveller(i, "extra", e.target.value)}>
                        {(t.kind === "adult" ? ["Male", "Female", "Other"] : ["With Extra Bed", "Without Extra Bed"]).map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel-card">
              <h2 style={{ fontSize: 19, marginBottom: 12 }}>Trip Protection &amp; Payment Mode</h2>
              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 14px", border: "1px solid var(--border-light)", borderRadius: 12, background: "var(--bg-canvas)", cursor: "pointer", marginBottom: 14 }}>
                <div>
                  <strong><i className="fa-solid fa-shield-halved" style={{ color: "var(--accent-green)" }}></i> SmartFareHub Travel Shield Insurance (+₹699 / traveller)</strong>
                  <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Covers medical emergencies, flight delays &amp; baggage loss</div>
                </div>
                <input type="checkbox" checked={insurance} onChange={(e) => setInsurance(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--accent-teal)" }} />
              </label>
              <div className="grid-2" style={{ gap: 12 }}>
                {[["full", "Pay Full Amount Now", "Instant e-vouchers & priority hotel confirmation"], ["token", "Pay 20% Booking Lock", "Lock price today; pay 80% balance 14 days prior"]].map(([v, t, s]) => (
                  <label key={v} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: 14, border: `1.5px solid ${paySchedule === v ? "var(--accent-coral)" : "var(--border-light)"}`, borderRadius: 12, cursor: "pointer" }}>
                    <input type="radio" name="paySchedule" checked={paySchedule === v} onChange={() => setPaySchedule(v)} style={{ marginTop: 4, accentColor: "var(--accent-coral)" }} />
                    <div><strong>{t}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{s}</div></div>
                  </label>
                ))}
              </div>
            </section>

            <section className="panel-card">
              <h2 style={H2}>Select Payment Option</h2>
              <div className="grid-4" style={{ gap: 10, marginBottom: 16 }}>
                {[["upi", "fa-solid fa-bolt", "UPI / QR Pay"], ["card", "fa-regular fa-credit-card", "Credit / Debit Card"], ["netbanking", "fa-solid fa-building-columns", "Net Banking"], ["emi", "fa-regular fa-calendar-check", "Zero-Cost EMI"]].map(([v, ic, l]) => (
                  <button key={v} type="button" className={`pay-method-tab ${payMethod === v ? "active" : ""}`} onClick={() => setPayMethod(v)}><i className={ic}></i> {l}</button>
                ))}
              </div>
              <div style={PANEL}>
                {payMethod === "upi" && (
                  <div className="form-group"><label className="form-label">Enter UPI ID (Google Pay, PhonePe, Paytm, BHIM)</label>
                    <input className="form-control" placeholder="name@bank" required />
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Instant verification • Zero convenience fee on UPI</span></div>
                )}
                {payMethod === "card" && (
                  <div className="grid-2" style={{ gap: 12 }}>
                    <div className="form-group" style={{ gridColumn: "1/-1" }}><label className="form-label">Card Number</label><input className="form-control" inputMode="numeric" placeholder="4532 XXXX XXXX 4821" required /></div>
                    <div className="form-group"><label className="form-label">Expiry (MM/YY)</label><input className="form-control" placeholder="09/29" required /></div>
                    <div className="form-group"><label className="form-label">CVV</label><input type="password" className="form-control" maxLength={4} required /></div>
                  </div>
                )}
                {payMethod === "netbanking" && (
                  <div className="form-group"><label className="form-label">Select Your Bank</label>
                    <select className="form-control">{["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank"].map((b) => <option key={b}>{b}</option>)}</select></div>
                )}
                {payMethod === "emi" && (
                  <div className="form-group"><label className="form-label">Select Zero-Cost EMI Tenure (3 / 6 Months)</label>
                    <select className="form-control"><option>3 Months @ 0% p.a. (HDFC / ICICI / Axis)</option><option>6 Months @ 0% p.a. (All Major Credit Cards)</option></select></div>
                )}
              </div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10 }}>This is a demo checkout — no real payment is processed and card details are not stored.</p>
              <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 18 }} disabled={busy || !totals}>
                {busy ? "Processing…" : `Pay ${formatINR(totals?.payable)} & Confirm Booking →`}
              </button>
            </section>
          </form>

          <aside className="panel-card sticky-aside">
            <h3 style={{ fontSize: 18, marginBottom: 14 }}>Selected Package Summary</h3>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <Img src={pkg.images[0]} alt={pkg.title} style={{ width: 76, height: 62, borderRadius: 10, flexShrink: 0 }} />
              <div>
                <strong style={{ fontSize: 14.5, display: "block", lineHeight: 1.25 }}>{pkg.title}</strong>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{pkg.durationLabel} • {tierLabel}</span>
                <span style={{ fontSize: 12, color: "var(--accent-teal)", fontWeight: 600, display: "block" }}><i className="fa-regular fa-calendar"></i> {date}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <input className="form-control" placeholder="Enter promo code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPromo()}>Apply</button>
            </div>
            {(catalog?.promos || []).length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {catalog.promos.map((p) => <button key={p.code} type="button" className="promo-code-chip" title={p.label} onClick={() => applyPromo(p.code)}>{p.code}</button>)}
              </div>
            )}
            <div style={{ fontSize: 12.5, marginBottom: 12, color: "var(--accent-teal)", fontWeight: 600 }}>{promoMsg}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 0", borderTop: "1px solid var(--border-light)", borderBottom: "1px solid var(--border-light)", fontSize: 13.5 }}>
              <SumRow label="Base Package Fare" value={formatINR(totals?.base)} />
              <SumRow label="Hotel Tier Upgrade" value={formatINR(totals?.tierDelta)} />
              <SumRow label="Travel Shield Insurance" value={formatINR(totals?.ins)} />
              <SumRow label="Promo Discount" value={`-${formatINR(totals?.disc)}`} color="var(--accent-teal)" />
              <SumRow label="GST (5%)" value={formatINR(totals?.tax)} />
            </div>
            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span>Total Package Value</span>
              <strong style={{ fontSize: 22, fontFamily: "var(--font-display)" }}>{formatINR(totals?.total)}</strong>
            </div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "var(--accent-teal-soft)", borderRadius: 10 }}>
              <strong style={{ fontSize: 13, color: "var(--accent-teal)" }}>Payable Now</strong>
              <strong style={{ fontSize: 19, color: "var(--accent-teal)" }}>{formatINR(totals?.payable)}</strong>
            </div>
          </aside>
        </div>
      </div></main>
    </>
  );
}

function Banner() {
  return (
    <section className="page-banner">
      <div className="container">
        <div className="breadcrumb"><Link to="/">Home</Link> <span>›</span> <Link to="/packages">Packages</Link> <span>›</span> <span>Booking &amp; Checkout</span></div>
        <h1>Complete Your Booking</h1>
        <p>Fast, transparent checkout with instant confirmation, 20% price-lock option, and 24×7 SmartFareHub concierge protection.</p>
      </div>
    </section>
  );
}
