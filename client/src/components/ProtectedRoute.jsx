import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, message = "Please log in to continue." }) {
  const { isLoggedIn, loading, openAuth } = useAuth();
  if (loading) return <div className="container section"><p>Loading…</p></div>;
  if (!isLoggedIn) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 520 }}>
          <div className="panel-card" style={{ textAlign: "center", padding: "44px 24px" }}>
            <div style={{ width: 62, height: 62, borderRadius: "50%", background: "var(--accent-coral-soft)", color: "var(--accent-coral)", display: "grid", placeItems: "center", fontSize: 26, margin: "0 auto 14px" }}>
              <i className="fa-regular fa-user"></i>
            </div>
            <h2 style={{ marginBottom: 8 }}>Login required</h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>{message}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button className="btn btn-primary" onClick={() => openAuth("login")}>Log In</button>
              <button className="btn btn-outline" onClick={() => openAuth("register")}>Create Account</button>
            </div>
          </div>
        </div>
      </section>
    );
  }
  return children;
}
