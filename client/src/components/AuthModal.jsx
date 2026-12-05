import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useApp } from "../context/AppContext.jsx";
import PasswordInput from "./PasswordInput.jsx";

export default function AuthModal() {
  const { authModal, closeAuth, openAuth, login, register } = useAuth();
  const { showToast } = useApp();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mode = authModal;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = mode === "login" ? await login(form.email, form.password) : await register(form);
      showToast(mode === "login" ? `Welcome back, ${u.fullName}!` : `Account created. Welcome, ${u.fullName}!`, "success");
      setForm({ fullName: "", email: "", phone: "", password: "" });
      closeAuth();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m) => { setError(""); openAuth(m); };

  return (
    <div className={`modal-backdrop ${mode ? "open" : ""}`} onClick={(e) => e.target === e.currentTarget && closeAuth()}>
      <div className="modal-dialog" style={{ maxWidth: 440 }}>
        {mode && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <h3>{mode === "login" ? "Log in to SmartFareHub" : "Create your account"}</h3>
                <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                  {mode === "login" ? "Access your trips, saved packages and bookings." : "Save trips, book tours and track custom requests."}
                </p>
              </div>
              <button className="icon-btn" onClick={closeAuth} aria-label="Close"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="auth-tabs">
              <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Log In</button>
              <button type="button" className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>Sign Up</button>
            </div>
            {error && <div className="form-error">{error}</div>}
            <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
              {mode === "register" && (
                <>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-control" value={form.fullName} onChange={set("fullName")} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Number</label>
                    <input className="form-control" type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 98..." />
                  </div>
                </>
              )}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" type="email" value={form.email} onChange={set("email")} required autoComplete="email" />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <PasswordInput value={form.password} onChange={set("password")} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} />
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
                {busy ? "Please wait…" : mode === "login" ? "Log In" : "Create Account"}
              </button>
            </form>
            {mode === "login" && (
              <p style={{ fontSize: 12.5, color: "var(--text-muted)", textAlign: "center", marginTop: 14 }}>
                Demo account: <strong>demo@smartfarehub.com</strong> / <strong>Demo@123</strong>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
