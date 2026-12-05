import { useState } from "react";
import { api } from "../../api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useApp } from "../../context/AppContext.jsx";
import PasswordInput from "../../components/PasswordInput.jsx";
import { Field, Loading, ModalShell, PageHead, SearchBox, useAction, useAdminPaged, Pager } from "./common.jsx";

function UserForm({ user, onSaved }) {
  const { closeModal } = useApp();
  const run = useAction();
  const isNew = !user;
  const [f, setF] = useState({ fullName: user?.fullName || "", email: user?.email || "", phone: user?.phone || "", city: user?.city || "", role: user?.role || "user", active: user ? user.active : true, smartMiles: user?.smartMiles ?? 0, password: "" });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    const body = { ...f, smartMiles: Number(f.smartMiles) };
    if (!body.password) delete body.password;
    const ok = await run(() => (isNew ? api.post("/admin/users", body) : api.put(`/admin/users/${user.id}`, body)), isNew ? "User created" : "User updated");
    if (ok) { closeModal(); onSaved(); }
  };
  return (
    <ModalShell title={isNew ? "Add User" : `Edit ${user.fullName}`}>
      <form onSubmit={submit} className="adm-form">
        <div className="grid-2" style={{ gap: 14 }}>
          <Field label="Full name"><input className="form-control" value={f.fullName} onChange={set("fullName")} required /></Field>
          <Field label="Email"><input type="email" className="form-control" value={f.email} onChange={set("email")} required /></Field>
          <Field label="Phone"><input className="form-control" value={f.phone} onChange={set("phone")} /></Field>
          <Field label="City"><input className="form-control" value={f.city} onChange={set("city")} /></Field>
          <Field label="Role">
            <select className="form-control" value={f.role} onChange={set("role")}><option value="user">User</option><option value="admin">Admin</option></select>
          </Field>
          <Field label="SmartMiles"><input type="number" className="form-control" value={f.smartMiles} onChange={set("smartMiles")} disabled={isNew} /></Field>
          <Field label={isNew ? "Password" : "Reset password"} hint={isNew ? "Minimum 6 characters" : "Leave blank to keep the current password"}>
            <PasswordInput value={f.password} onChange={set("password")} required={isNew} minLength={f.password ? 6 : undefined} autoComplete="new-password" />
          </Field>
          {!isNew && (
            <Field label="Account status">
              <select className="form-control" value={f.active ? "1" : "0"} onChange={(e) => setF((x) => ({ ...x, active: e.target.value === "1" }))}><option value="1">Active</option><option value="0">Disabled (cannot log in)</option></select>
            </Field>
          )}
        </div>
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isNew ? "Create User" : "Save Changes"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function Users() {
  const { user: me } = useAuth();
  const { openModal } = useApp();
  const [q, setQ] = useState("");
  const { items: list, total, error, reload, page, size, setPage } = useAdminPaged("/admin/users", q);
  const run = useAction();
  if (!list) return <Loading error={error} />;

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.fullName}? Their bookings, requests and wishlist are deleted too. This cannot be undone.`)) return;
    if (await run(() => api.del(`/admin/users/${u.id}`), "User deleted")) reload();
  };
  const toggle = async (u) => {
    if (await run(() => api.put(`/admin/users/${u.id}`, { active: !u.active }), u.active ? "User disabled" : "User enabled")) reload();
  };

  return (
    <>
      <PageHead title={`Users (${total})`} subtitle="Manage accounts, roles and access."
        action={<button className="btn btn-primary btn-sm" onClick={() => openModal(<UserForm onSaved={reload} />)}>+ Add User</button>} />
      <div style={{ marginBottom: 14 }}><SearchBox value={q} onChange={setQ} placeholder="Search name, email, phone, city…" /></div>
      <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead><tr><th>User</th><th>Phone / City</th><th>Role</th><th>Status</th><th>Bookings</th><th>Joined</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.fullName}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{u.email}</div></td>
                <td>{u.phone || "—"}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{u.city}</div></td>
                <td><span className={`badge ${u.role === "admin" ? "badge-coral" : "badge-gold"}`}>{u.role}</span></td>
                <td><span className={`badge ${u.active ? "badge-teal" : "badge-dark"}`}>{u.active ? "Active" : "Disabled"}</span></td>
                <td>{u.bookings}</td>
                <td>{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openModal(<UserForm user={u} onSaved={reload} />)}>Edit</button>{" "}
                  {u.id !== me.id && <button className="btn btn-ghost btn-sm" onClick={() => toggle(u)}>{u.active ? "Disable" : "Enable"}</button>}{" "}
                  {u.id !== me.id && <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(u)}>Delete</button>}
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={7}>No users match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager page={page} size={size} total={total} onPage={setPage} />
    </>
  );
}
