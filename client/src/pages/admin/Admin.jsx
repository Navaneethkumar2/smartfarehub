import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { PageHead, Loading, useAdminList, money } from "./common.jsx";
import Users from "./Users.jsx";
import Orders from "./Orders.jsx";
import Promos from "./Promos.jsx";
import PageManager from "./PageManager.jsx";

const TABS = [
  ["overview", "fa-solid fa-gauge-high", "Overview"],
  ["__", "Page Builder"],
  ["page-home", "fa-solid fa-house", "Home Page"],
  ["page-domestic", "fa-solid fa-landmark-dome", "Domestic Page"],
  ["page-international", "fa-solid fa-earth-americas", "International Page"],
  ["page-destinations", "fa-solid fa-compass", "Destinations Page"],
  ["page-packages", "fa-solid fa-suitcase-rolling", "Tour Packages Page"],
  ["page-customize", "fa-solid fa-wand-magic-sparkles", "Plan Custom Trip Page"],
  ["__", "Manage"],
  ["users", "fa-solid fa-users", "Users"],
  ["bookings", "fa-solid fa-ticket", "Bookings & Payments"],
  ["requests", "fa-solid fa-envelope-open-text", "Custom Requests"],
  ["promos", "fa-solid fa-tags", "Promo Codes"],
];

function StatCard({ icon, label, value, sub, color = "var(--accent-coral)", bg = "var(--accent-coral-soft)" }) {
  return (
    <div className="panel-card adm-stat">
      <div style={{ width: 48, height: 48, borderRadius: 14, background: bg, color, display: "grid", placeItems: "center", fontSize: 20, flexShrink: 0 }}><i className={icon}></i></div>
      <div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
        <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "var(--font-display)", lineHeight: 1.2 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{sub}</div>}
      </div>
    </div>
  );
}

function Overview() {
  const { data: s, error } = useAdminList("/admin/stats");
  if (!s) return <Loading error={error} />;
  const max = Math.max(1, ...s.byStatus.map((x) => x.n));
  return (
    <>
      <PageHead title="Overview" subtitle="Live snapshot of your travel business." />
      <div className="adm-stats">
        <StatCard icon="fa-solid fa-indian-rupee-sign" label="Revenue" value={money(s.bookings.revenue)} sub={`of ${money(s.bookings.value)} booked value`} color="var(--accent-green)" bg="var(--accent-green-soft)" />
        <StatCard icon="fa-solid fa-ticket" label="Bookings" value={s.bookings.total} />
        <StatCard icon="fa-solid fa-users" label="Users" value={s.users.total} sub={`${s.users.admins} admin · ${s.users.disabled} disabled`} color="#9E6307" bg="var(--accent-gold-soft)" />
        <StatCard icon="fa-solid fa-wand-magic-sparkles" label="Requests" value={s.custom.total} sub={`${s.custom.pending} awaiting review`} />
      </div>
      <div className="adm-cols">
        <div className="panel-card">
          <h3 style={{ fontSize: 17, marginBottom: 14 }}>Bookings by status</h3>
          {s.byStatus.length ? s.byStatus.map((x) => (
            <div key={x.status} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}><span>{x.status}</span><strong>{x.n}</strong></div>
              <div style={{ height: 8, background: "var(--bg-soft)", borderRadius: 99 }}><div style={{ width: `${(x.n / max) * 100}%`, height: "100%", background: "var(--accent-coral)", borderRadius: 99 }}></div></div>
            </div>
          )) : <p>No bookings yet.</p>}
        </div>
        <div className="panel-card">
          <h3 style={{ fontSize: 17, marginBottom: 14 }}>Top packages</h3>
          {s.top.length ? s.top.map((t, i) => (
            <div key={t.pkg_id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: i < s.top.length - 1 ? "1px solid var(--border-light)" : "none", fontSize: 13.5 }}>
              <span><strong>{i + 1}.</strong> {t.title}</span><span style={{ whiteSpace: "nowrap" }}>{t.bookings} · {money(t.revenue)}</span>
            </div>
          )) : <p>No bookings yet.</p>}
        </div>
      </div>
      <div className="adm-cols">
        <div className="panel-card data-table-wrap">
          <h3 style={{ fontSize: 17, marginBottom: 12 }}>Recent bookings</h3>
          <table className="data-table"><tbody>
            {s.recent.map((b) => <tr key={b.booking_id}><td><strong>{b.booking_id}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{b.full_name}</div></td><td>{money(b.total_paid)}</td><td><span className="badge badge-teal">{b.status}</span></td></tr>)}
            {!s.recent.length && <tr><td>No bookings yet.</td></tr>}
          </tbody></table>
        </div>
        <div className="panel-card data-table-wrap">
          <h3 style={{ fontSize: 17, marginBottom: 12 }}>Newest users</h3>
          <table className="data-table"><tbody>
            {s.newUsers.map((u) => <tr key={u.id}><td><strong>{u.full_name}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{u.email}</div></td><td>{new Date(u.created_at).toLocaleDateString("en-IN")}</td></tr>)}
          </tbody></table>
        </div>
      </div>
      <p style={{ marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>Catalog: {s.packages} packages · {s.destinations} destinations</p>
    </>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const { tab = "overview" } = useParams();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sfh_admin_collapsed") === "1");
  const toggleSide = () => setCollapsed((c) => { localStorage.setItem("sfh_admin_collapsed", c ? "0" : "1"); return !c; });
  const navigate = useNavigate();

  if (user.role !== "admin") {
    return (
      <section className="section"><div className="container" style={{ maxWidth: 520 }}>
        <div className="panel-card" style={{ textAlign: "center", padding: "44px 24px" }}>
          <h2 style={{ marginBottom: 8 }}>Admins only</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>Your account doesn't have access to the admin dashboard.</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </div></section>
    );
  }

  const view = {
    overview: <Overview />, users: <Users />,
    bookings: <Orders mode="bookings" />, requests: <Orders mode="requests" />, promos: <Promos />,
    "page-home": <PageManager page="home" />, "page-packages": <PageManager page="packages" />, "page-domestic": <PageManager page="domestic" />, "page-international": <PageManager page="international" />,
    "page-destinations": <PageManager page="destinations" />, "page-customize": <PageManager page="customize" />,
  }[tab] || <Overview />;

  return (
    <>
      <section className="page-banner" style={{ padding: "30px 0" }}>
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link> <span>›</span> <span>Admin Dashboard</span></div>
          <h1>Admin Dashboard</h1>
          <p>Full control over users, packages, destinations, bookings, requests, offers and every page of the website.</p>
        </div>
      </section>
      <main className="section-sm">
        <div className="adm-wrap">
          <div className={`adm-shell ${collapsed ? "is-collapsed" : ""}`}>
            <aside className="adm-side">
              <div className="adm-side-top">
                <span className="adm-side-title">Admin Menu</span>
                <button type="button" className="adm-collapse" onClick={toggleSide} aria-label={collapsed ? "Expand menu" : "Collapse menu"} title={collapsed ? "Show menu text" : "Hide menu text"}>
                  <i className={`fa-solid ${collapsed ? "fa-angles-right" : "fa-angles-left"}`}></i>
                </button>
              </div>
              <nav className="adm-nav">
                {TABS.map(([k, ic, label], i) => k === "__" ? (
                  <div key={k + i} className="adm-group"><span>{ic}</span></div>
                ) : (
                  <button key={k} type="button" className={`adm-item ${tab === k ? "active" : ""}`} title={label} onClick={() => navigate(k === "overview" ? "/admin" : `/admin/${k}`)}>
                    <i className={`${ic} fa-fw`}></i><span className="adm-label">{label}</span>
                  </button>
                ))}
              </nav>
            </aside>
            <div className="adm-main">{view}</div>
          </div>
        </div>
      </main>
    </>
  );
}
