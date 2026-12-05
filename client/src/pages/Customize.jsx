import { Fragment, useEffect, useState } from "react";
import Sections, { PageBanner, usePage } from "../components/Sections.jsx";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatINR } from "../utils.js";


const H2 = { fontSize: 19, marginBottom: 16 };
const BOX = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, border: "1px solid var(--border-light)", borderRadius: 12 };

const Row = ({ label, value }) => (
  <div style={{ display: "flex", justifyContent: "space-between" }}>
    <span style={{ color: "var(--text-secondary)" }}>{label}</span><strong>{value}</strong>
  </div>
);

function Stepper({ value, set, min, max }) {
  return (
    <div className="stepper-control">
      <button type="button" className="stepper-btn" onClick={() => set(Math.max(min, value - 1))}>−</button>
      <strong>{value}</strong>
      <button type="button" className="stepper-btn" onClick={() => set(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

export default function Customize() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const { catalog, closeModal, openModal, showToast } = useApp();
  const dests = catalog.customDestinations;
  const acts = catalog.customActivities;
  const pg = usePage("customize");
  const lists = pg.lists;
  const HOTELS = lists.hotels || [];
  const TRANSPORT = lists.transports || [];
  const MEALS = (lists.meals || []).map((m) => [String(m.value), m.label]);
  const CITIES = lists.cities || [];

  const [destId, setDestId] = useState(dests.some((d) => d.id === sp.get("dest")) ? sp.get("dest") : dests[0]?.id || "");
  const [departCity, setDepartCity] = useState(CITIES[0] || "");
  const [start, setStart] = useState(() => new Date(Date.now() + 21 * 86400000).toISOString().split("T")[0]);
  const [nights, setNights] = useState(5);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [hotel, setHotel] = useState((HOTELS[1] || HOTELS[0] || {}).name || "");
  const [meals, setMeals] = useState((MEALS[1] || MEALS[0] || ["0"])[0]);
  const [transport, setTransport] = useState((TRANSPORT[0] || {}).name || "");
  const [flights, setFlights] = useState(false);
  const [picked, setPicked] = useState(new Set());
  const [contact, setContact] = useState({
    name: "", phone: "", email: "", occasion: "Family Vacation",
    notes: sp.get("exp") ? `Please include activity: ${sp.get("exp")}` : "",
  });
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setContact((c) => ({ ...c, name: c.name || user.fullName, phone: c.phone || user.phone, email: c.email || user.email }));
  }, [user]);

  const body = {
    destId, nights, adults, children, hotelPref: hotel, transportPref: transport,
    mealPerNight: Number(meals), includeFlights: flights, activityIds: [...picked],
  };
  const bodyKey = JSON.stringify(body);
  useEffect(() => {
    let live = true;
    api.post("/catalog/custom-quote", body).then((q) => live && setQuote(q)).catch(() => {});
    return () => { live = false; };
  }, [bodyKey]); // eslint-disable-line

  const dest = dests.find((d) => d.id === destId) || dests[0];
  const setC = (k) => (e) => setContact((c) => ({ ...c, [k]: e.target.value }));
  const togglePick = (id) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast("Please log in to submit your custom trip request.", "warn");
      openAuth("login");
      return;
    }
    setBusy(true);
    try {
      const mealText = (MEALS.find(([v]) => v === meals) || ["", ""])[1].split("—")[0].trim();
      const r = await api.post("/me/custom-requests", {
        ...body, startDate: start, mealText, departCity, occasion: contact.occasion, notes: contact.notes.trim(),
        contact: { name: contact.name, phone: contact.phone, email: contact.email },
      });
      openModal(
        <div style={{ textAlign: "center", padding: "12px 6px" }}>
          <div style={{ width: 62, height: 62, borderRadius: "50%", background: "var(--accent-teal-soft)", color: "var(--accent-teal)", display: "grid", placeItems: "center", fontSize: 26, margin: "0 auto 14px" }}>
            <i className="fa-solid fa-check"></i>
          </div>
          <span className="badge badge-teal">Custom Request Submitted</span>
          <h2 style={{ margin: "10px 0 6px" }}>Reference ID: {r.requestId}</h2>
          <p style={{ color: "var(--text-secondary)", maxWidth: 460, margin: "0 auto 18px" }}>
            Your tailored <strong>{r.nights}N {r.destination}</strong> itinerary ({formatINR(r.estimatedCost)} est.) is now saved in your dashboard. A specialist will share day-wise hotel options shortly.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => { closeModal(); navigate("/dashboard#custom"); }}>Track in My Dashboard</button>
            <button className="btn btn-outline" onClick={closeModal}>Stay Here</button>
          </div>
        </div>
      );
    } catch (err) {
      showToast(err.message, "warn");
    } finally {
      setBusy(false);
    }
  };

  const formBlocks = pg.blocks.filter((b) => b.block !== "estimator" && b.enabled !== false).map((b) => b.block);
  const estimatorOn = pg.show("estimator");
  const estimatorFirst = formBlocks.length ? pg.order("estimator") < Math.min(...formBlocks.map((id) => pg.order(id))) : false;
  const SEC_trip = (n) => (
              <section className="panel-card">
                <h2 style={H2}>{n}. {pg.title("trip", "Destination &amp; Travel Dates")}</h2>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Select Destination</label>
                    <select className="form-control" value={destId} onChange={(e) => setDestId(e.target.value)} required>
                      {dests.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Departure City</label>
                    <select className="form-control" value={departCity} onChange={(e) => setDepartCity(e.target.value)}>
                      {CITIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-control" value={start} onChange={(e) => setStart(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (Nights)</label>
                    <select className="form-control" value={nights} onChange={(e) => setNights(Number(e.target.value))}>
                      {[3, 4, 5, 6, 7, 9].map((n) => <option key={n} value={n}>{n} Nights / {n + 1} Days</option>)}
                    </select>
                  </div>
                </div>
              </section>
  );
  const SEC_travellers = (n) => (
              <section className="panel-card">
                <h2 style={H2}>{n}. {pg.title("travellers", "Number of Travellers")}</h2>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div style={BOX}><div><strong>Adults (12+ yrs)</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>Twin / Double sharing basis</div></div><Stepper value={adults} set={setAdults} min={1} max={16} /></div>
                  <div style={BOX}><div><strong>Children (2–11 yrs)</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>60% of adult land rate</div></div><Stepper value={children} set={setChildren} min={0} max={10} /></div>
                </div>
              </section>
  );
  const SEC_hotel = (n) => (
              <section className="panel-card">
                <h2 style={{ ...H2, marginBottom: 14 }}>{n}. {pg.title("hotel", "Hotel Preferences &amp; Meal Plan")}</h2>
                <div className="grid-3" style={{ gap: 12, marginBottom: 16 }}>
                  {HOTELS.map((h) => (
                    <div key={h.name} className={`choice-card ${hotel === h.name ? "active" : ""}`} onClick={() => setHotel(h.name)}>
                      <strong>{h.title}</strong>
                      <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>{h.text}</p>
                      {h.badge && <span className={`badge badge-${h.badgeColor || "teal"}`} style={{ marginTop: 8 }}>{h.badge}</span>}
                    </div>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label">Meal Plan Preference</label>
                  <select className="form-control" value={meals} onChange={(e) => setMeals(e.target.value)}>
                    {MEALS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </section>
  );
  const SEC_transport = (n) => (
              <section className="panel-card">
                <h2 style={{ ...H2, marginBottom: 14 }}>{n}. {pg.title("transport", "Transportation &amp; Flights")}</h2>
                <div className="grid-3" style={{ gap: 12, marginBottom: 16 }}>
                  {TRANSPORT.map((t) => (
                    <div key={t.name} className={`choice-card ${transport === t.name ? "active" : ""}`} onClick={() => setTransport(t.name)}>
                      <strong>{t.title}</strong>
                      <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginTop: 4 }}>{t.text}</p>
                      <div style={{ fontSize: 12, fontWeight: 700, marginTop: 6 }}>+{formatINR(t.cost)} / day</div>
                    </div>
                  ))}
                </div>
                <label className="activity-row">
                  <div>
                    <strong><i className="fa-solid fa-plane-up" style={{ color: "var(--accent-primary)" }}></i> Include Roundtrip Economy Flights</strong>
                    <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Estimated airfare from your departure city added to quote</div>
                  </div>
                  <input type="checkbox" checked={flights} onChange={(e) => setFlights(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--accent-teal)" }} />
                </label>
              </section>
  );
  const SEC_activities = (n) => (
              <section className="panel-card">
                <h2 style={{ ...H2, marginBottom: 6 }}>{n}. {pg.title("activities", "Add Curated Activities &amp; Experiences")}</h2>
                <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginBottom: 14 }}>Select experiences you want pre-booked in your itinerary.</p>
                <div style={{ display: "grid", gap: 10 }}>
                  {acts.map((a) => (
                    <label key={a.id} className={`activity-row ${picked.has(a.id) ? "checked" : ""}`}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <input type="checkbox" checked={picked.has(a.id)} onChange={() => togglePick(a.id)} style={{ width: 17, height: 17, accentColor: "var(--accent-teal)" }} />
                        <div><strong style={{ fontSize: 14 }}>{a.name}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>Per person add-on</div></div>
                      </div>
                      <strong style={{ color: "var(--bg-dark)" }}>+{formatINR(a.price)}</strong>
                    </label>
                  ))}
                </div>
              </section>
  );
  const SEC_contact = (n) => (
              <section className="panel-card">
                <h2 style={{ ...H2, marginBottom: 14 }}>{n}. {pg.title("contact", "Your Contact Details &amp; Special Requests")}</h2>
                <div className="grid-2" style={{ gap: 14 }}>
                  <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={contact.name} onChange={setC("name")} required /></div>
                  <div className="form-group"><label className="form-label">Mobile / WhatsApp Number</label><input type="tel" className="form-control" value={contact.phone} onChange={setC("phone")} required /></div>
                  <div className="form-group"><label className="form-label">Email Address</label><input type="email" className="form-control" value={contact.email} onChange={setC("email")} required /></div>
                  <div className="form-group">
                    <label className="form-label">Trip Occasion</label>
                    <select className="form-control" value={contact.occasion} onChange={setC("occasion")}>
                      {["Family Vacation", "Honeymoon / Anniversary", "Friends Adventure", "Corporate / Group Offsite"].map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: 14 }}>
                  <label className="form-label">Special Requests (Dietary, Wheelchair access, Room decor, etc.)</label>
                  <textarea rows="3" className="form-control" placeholder="e.g. Anniversary room decor on Day 2, pure veg meals..." value={contact.notes} onChange={setC("notes")} />
                </div>
              </section>
  );
  const FORM = { trip: SEC_trip, travellers: SEC_travellers, hotel: SEC_hotel, transport: SEC_transport, activities: SEC_activities, contact: SEC_contact };

  return (
    <>
      <PageBanner page={"customize"} crumb="Plan Custom Trip" />
      <Sections page={"customize"} where="top" />
      <main className="section">
        <div className="container">
          <form className={estimatorOn ? (estimatorFirst ? "layout-sidebar-left" : "layout-sidebar-right") : ""} onSubmit={submit}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {formBlocks.map((id, i) => <Fragment key={id}>{FORM[id](i + 1)}</Fragment>)}
              {!estimatorOn && (
                <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>{busy ? "Submitting…" : user ? "Submit Custom Trip Request" : "Log In to Submit Request"}</button>
              )}
            </div>

            {estimatorOn && <aside className="panel-card sticky-aside" style={estimatorFirst ? undefined : { order: 2 }}>
              <span className="badge badge-coral" style={{ marginBottom: 10 }}>{pg.title("estimator", "Live Trip Cost Estimator")}</span>
              <h3 style={{ fontSize: 20, marginBottom: 4 }}>{dest?.name}</h3>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                {nights} Nights / {nights + 1} Days • {adults} Adult{adults > 1 ? "s" : ""}{children ? `, ${children} Child${children > 1 ? "ren" : ""}` : ""}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 0", borderTop: "1px solid var(--border-light)", borderBottom: "1px solid var(--border-light)", fontSize: 13.5 }}>
                <Row label="Stays & Land Package" value={formatINR(quote?.land)} />
                <Row label="Meal Plan" value={formatINR(quote?.meals)} />
                <Row label="Transport & Flights" value={formatINR(quote?.transport)} />
                <Row label="Added Activities" value={formatINR(quote?.activities)} />
                <Row label="Estimated GST (5%)" value={formatINR(quote?.tax)} />
              </div>
              <div style={{ margin: "16px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", display: "block" }}>Estimated Package Cost</span>
                  <span style={{ fontSize: 12.5, color: "var(--accent-coral)", fontWeight: 600 }}>{formatINR((quote?.total || 0) / (adults + children))} avg / traveller</span>
                </div>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: 28, color: "var(--bg-dark)" }}>{formatINR(quote?.total)}</strong>
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                {busy ? "Submitting…" : user ? "Submit Custom Trip Request" : "Log In to Submit Request"}
              </button>
              <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", marginTop: 10 }}>
                Your request is saved to your Dashboard and assigned to a destination specialist within 30 minutes.
              </p>
            </aside>}
          </form>
        </div>
      </main>
      <Sections page={"customize"} where="bottom" />
    </>
  );
}
