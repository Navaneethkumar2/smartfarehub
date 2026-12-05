import { useState } from "react";
import { api } from "../../api.js";
import { useApp } from "../../context/AppContext.jsx";
import { Field, Loading, ModalShell, PageHead, useAction, useAdminList, money } from "./common.jsx";

function PromoForm({ promo, onSaved }) {
  const { closeModal } = useApp();
  const run = useAction();
  const isNew = !promo;
  const [f, setF] = useState(promo || { code: "", label: "", type: "percent", value: "", max: "" });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() => (isNew ? api.post("/admin/promos", f) : api.put(`/admin/promos/${promo.code}`, f)), isNew ? "Promo created" : "Promo updated");
    if (ok) { closeModal(); onSaved(); }
  };
  return (
    <ModalShell title={isNew ? "Add Promo Code" : `Edit ${promo.code}`}>
      <form onSubmit={submit} className="adm-form">
        <div className="grid-2" style={{ gap: 14 }}>
          <Field label="Code"><input className="form-control" value={f.code} onChange={set("code")} disabled={!isNew} required style={{ textTransform: "uppercase" }} /></Field>
          <Field label="Type"><select className="form-control" value={f.type} onChange={set("type")}><option value="percent">Percent (%)</option><option value="flat">Flat amount (₹)</option></select></Field>
          <Field label={f.type === "percent" ? "Discount (%)" : "Discount (₹)"}><input type="number" min="1" className="form-control" value={f.value} onChange={set("value")} required /></Field>
          <Field label="Maximum discount (₹)"><input type="number" min="1" className="form-control" value={f.max} onChange={set("max")} required /></Field>
        </div>
        <Field label="Label shown to customers"><input className="form-control" value={f.label} onChange={set("label")} placeholder="10% off up to ₹12,000" required /></Field>
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isNew ? "Create" : "Save"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function Promos() {
  const { openModal } = useApp();
  const { data, error, reload } = useAdminList("/admin/promos");
  const run = useAction();
  if (!data) return <Loading error={error} />;
  const remove = async (p) => {
    if (!window.confirm(`Delete promo code ${p.code}?`)) return;
    if (await run(() => api.del(`/admin/promos/${p.code}`), "Promo deleted")) reload();
  };
  const toggle = async (p) => {
    if (await run(() => api.put(`/admin/promos/${p.code}/active`, { active: !p.active }), p.active ? `${p.code} deactivated — hidden from the site` : `${p.code} activated — live on the site`)) reload();
  };
  return (
    <>
      <PageHead title={`Promo Codes (${data.length})`} subtitle="Only Active codes work at checkout and are shown to customers. New codes start Inactive — click Activate to publish."
        action={<button className="btn btn-primary btn-sm" onClick={() => openModal(<PromoForm onSaved={reload} />)}>+ Add Promo</button>} />
      <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead><tr><th>Code</th><th>Description</th><th>Discount</th><th>Max</th><th>Status</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.code}>
                <td><strong>{p.code}</strong></td><td>{p.label}</td>
                <td>{p.type === "percent" ? `${p.value}%` : money(p.value)}</td><td>{money(p.max)}</td>
                <td><span className={`badge ${p.active ? "badge-teal" : "badge-dark"}`}>{p.active ? "Active" : "Inactive"}</span></td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className={`btn btn-sm ${p.active ? "btn-ghost" : "btn-primary"}`} onClick={() => toggle(p)}>{p.active ? "Deactivate" : "Activate"}</button>{" "}
                  <button className="btn btn-outline btn-sm" onClick={() => openModal(<PromoForm promo={p} onSaved={reload} />)}>Edit</button>{" "}
                  <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {!data.length && <tr><td colSpan={6}>No promo codes.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
