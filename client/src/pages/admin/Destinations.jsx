import { useState } from "react";
import { api } from "../../api.js";
import { useApp } from "../../context/AppContext.jsx";
import Img from "../../components/Img.jsx";
import { DestinationPreview } from "./previews.jsx";
import { Field, FormSection, ImageField, Preview, Loading, ModalShell, PageHead, SearchBox, useAction, useAdminList, lines } from "./common.jsx";

const EMPTY = { name: "", country: "India", state: "", zone: "North India", scope: "Domestic", bestTime: "", avgBudget: "", description: "", image: "", cities: "", highlights: "", popular: false };
const ZONES = ["North India", "South India", "East India", "West India", "International"];

export function DestinationForm({ dest, onSaved, defaults }) {
  const { closeModal, reloadCatalog } = useApp();
  const run = useAction();
  const isNew = !dest;
  const [f, setF] = useState(dest ? { ...EMPTY, ...dest, cities: lines(dest.cities), highlights: lines(dest.highlights) } : { ...EMPTY, ...defaults });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  // keep Scope and Zone consistent: International scope <-> International zone
  const setScope = (e) => { const scope = e.target.value; setF((x) => ({ ...x, scope, zone: scope === "International" ? "International" : x.zone === "International" ? "North India" : x.zone })); };
  const setZone = (e) => { const zone = e.target.value; setF((x) => ({ ...x, zone, scope: zone === "International" ? "International" : "Domestic" })); };
  const submit = async (e) => {
    e.preventDefault();
    if (!f.image) return run(async () => { throw new Error("Add an image URL or upload an image file."); });
    const ok = await run(() => (isNew ? api.post("/admin/destinations", f) : api.put(`/admin/destinations/${dest.id}`, f)), isNew ? "Destination created" : "Destination updated");
    if (ok) { closeModal(); onSaved(); reloadCatalog(); }
  };
  return (
    <ModalShell title={isNew ? "Add Destination" : `Edit: ${dest.name}`} aside={<Preview k={JSON.stringify(f)} note="This is how the card looks on the Destinations page and, when marked popular, on the home page."><DestinationPreview f={f} /></Preview>}>
      <form onSubmit={submit} className="adm-form">
        <FormSection icon="fa-solid fa-signature" title="Basic details">
          <div className="grid-3" style={{ gap: 14 }}>
            <Field label="Name"><input className="form-control" value={f.name} onChange={set("name")} required /></Field>
            <Field label="Country"><input className="form-control" value={f.country} onChange={set("country")} required /></Field>
            <Field label="State / Province"><input className="form-control" value={f.state} onChange={set("state")} required /></Field>
          </div>
        </FormSection>
        <FormSection icon="fa-solid fa-location-dot" title="Location & budget" hint="Scope and zone decide which home-page group the card belongs to">
          <div className="grid-4" style={{ gap: 14 }}>
            <Field label="Scope"><select className="form-control" value={f.scope} onChange={setScope}><option>Domestic</option><option>International</option></select></Field>
            <Field label="Zone"><select className="form-control" value={f.zone} onChange={setZone}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select></Field>
            <Field label="Best time"><input className="form-control" value={f.bestTime} onChange={set("bestTime")} placeholder="Mar – Jun" /></Field>
            <Field label="Average budget"><input className="form-control" value={f.avgBudget} onChange={set("avgBudget")} placeholder="₹18,500" /></Field>
          </div>
        </FormSection>
        <FormSection icon="fa-regular fa-image" title="Cover image">
          <ImageField label="Image" required value={f.image} onChange={(v) => setF((x) => ({ ...x, image: v }))} />
        </FormSection>
        <FormSection icon="fa-solid fa-align-left" title="About this destination">
          <Field label="Description"><textarea rows="3" className="form-control" value={f.description} onChange={set("description")} /></Field>
          <div className="grid-2" style={{ gap: 14 }}>
            <Field label="Popular cities" hint="One per line"><textarea rows="4" className="form-control" value={f.cities} onChange={set("cities")} /></Field>
            <Field label="Top experiences" hint="One per line"><textarea rows="4" className="form-control" value={f.highlights} onChange={set("highlights")} /></Field>
          </div>
        </FormSection>
        <label className="toggle-row"><input type="checkbox" checked={!!f.popular} onChange={(e) => setF((x) => ({ ...x, popular: e.target.checked }))} />
          <span><strong>Show in "Popular Destinations" on the home page</strong>
            <small>The home page shows 8 cards: one per region (North, South, West, East India) plus the 2 newest popular Domestic and 2 newest popular International destinations. A new popular destination replaces the oldest card in its group.</small></span></label>
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isNew ? "Create Destination" : "Save Changes"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function Destinations() {
  const { openModal, reloadCatalog } = useApp();
  const { data, error, reload } = useAdminList("/admin/destinations");
  const run = useAction();
  const [q, setQ] = useState("");
  if (!data) return <Loading error={error} />;
  const list = data.filter((d) => `${d.name} ${d.country} ${d.state} ${d.zone}`.toLowerCase().includes(q.toLowerCase()));
  const remove = async (d) => {
    if (!window.confirm(`Delete destination "${d.name}"?`)) return;
    if (await run(() => api.del(`/admin/destinations/${d.id}`), "Destination deleted")) { reload(); reloadCatalog(); }
  };
  return (
    <>
      <PageHead title={`Destinations (${data.length})`} subtitle="Manage the destinations explorer."
        action={<button className="btn btn-primary btn-sm" onClick={() => openModal(<DestinationForm onSaved={reload} />)}>+ Add Destination</button>} />
      <div style={{ marginBottom: 14 }}><SearchBox value={q} onChange={setQ} placeholder="Search name, state, country, zone…" /></div>
      <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead><tr><th>Destination</th><th>Region</th><th>Best time</th><th>From</th><th>Popular</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id}>
                <td><div style={{ display: "flex", gap: 10, alignItems: "center" }}><Img src={d.image} alt="" style={{ width: 56, height: 42, borderRadius: 8, flexShrink: 0 }} /><div><strong>{d.name}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{d.country} · {d.state}</div></div></div></td>
                <td>{d.zone}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{d.scope}</div></td>
                <td>{d.bestTime}</td><td>{d.avgBudget}</td>
                <td>{d.popular ? <span className="badge badge-teal">Yes</span> : "—"}</td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openModal(<DestinationForm dest={d} onSaved={reload} />)}>Edit</button>{" "}
                  <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(d)}>Delete</button>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6}>No destinations match your search.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
