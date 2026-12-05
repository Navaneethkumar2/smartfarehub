import { useState } from "react";
import { api } from "../../api.js";
import { useApp } from "../../context/AppContext.jsx";
import Img from "../../components/Img.jsx";
import { PackagePreview } from "./previews.jsx";
import { Field, FormSection, ImageListField, Preview, Loading, ModalShell, PageHead, SearchBox, useAction, useAdminList, lines, money } from "./common.jsx";

const EMPTY = {
  title: "", scope: "Domestic", zone: "North India", category: "Family", destinationId: "", destinationName: "", price: "", oldPrice: "", days: 5, nights: 4,
  rating: 4.5, reviewCount: 0, hotelStars: 3, discount: "", featured: false, trending: false, availableDates: "", placesCovered: "", highlights: "",
  inclusions: "", exclusions: "", images: "", transport: "",
};
const ZONES = ["North India", "South India", "East India", "West India", "International"];
const CATS = ["Family", "Honeymoon", "Adventure", "Group", "Weekend"];

export function PackageForm({ pkg, destinations, onSaved, defaults }) {
  const { closeModal, reloadCatalog } = useApp();
  const run = useAction();
  const isNew = !pkg;
  const [f, setF] = useState(() => pkg ? {
    ...EMPTY, ...pkg, availableDates: lines(pkg.availableDates), placesCovered: lines(pkg.placesCovered), highlights: lines(pkg.highlights),
    inclusions: lines(pkg.inclusions), exclusions: lines(pkg.exclusions), images: lines(pkg.images),
  } : { ...EMPTY, ...defaults });
  const [adv, setAdv] = useState(() => JSON.stringify({ hotels: pkg?.hotels, itinerary: pkg?.itinerary || [], reviews: pkg?.reviews || [] }, null, 2));
  const [showAdv, setShowAdv] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const check = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.checked }));

  const pickDestination = (e) => {
    const d = destinations.find((x) => x.id === e.target.value);
    setF((x) => ({ ...x, destinationId: e.target.value, ...(d ? { destinationName: `${d.name}, ${d.country}`, zone: d.zone, scope: d.scope } : {}) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!lines(f.images).split("\n").some((x) => x.trim())) return run(async () => { throw new Error("Add at least one image — a URL or an uploaded file."); });
    let extra = {};
    if (showAdv) {
      try { extra = JSON.parse(adv); } catch { return run(async () => { throw new Error("Advanced JSON is not valid JSON."); }); }
      if (!extra.hotels) delete extra.hotels;
    }
    const body = { ...f, ...extra, price: Number(f.price), oldPrice: Number(f.oldPrice) || Number(f.price), days: Number(f.days), nights: Number(f.nights) };
    const ok = await run(() => (isNew ? api.post("/admin/packages", body) : api.put(`/admin/packages/${pkg.id}`, body)), isNew ? "Package created" : "Package updated");
    if (ok) { closeModal(); onSaved(); reloadCatalog(); }
  };

  return (
    <ModalShell title={isNew ? "Add Package" : `Edit: ${pkg.title}`} aside={<Preview k={JSON.stringify(f)} note="A live copy of the package card shown on the site."><PackagePreview f={f} /></Preview>}>
      <form onSubmit={submit} className="adm-form">
        <FormSection icon="fa-solid fa-suitcase-rolling" title="Basic info">
          <Field label="Package title"><input className="form-control" value={f.title} onChange={set("title")} required /></Field>
          <div className="grid-3" style={{ gap: 14 }}>
            <Field label="Destination (optional link)">
              <select className="form-control" value={f.destinationId} onChange={pickDestination}>
                <option value="">— none —</option>{destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Destination label"><input className="form-control" value={f.destinationName} onChange={set("destinationName")} placeholder="Kashmir, India" required /></Field>
            <Field label="Category"><select className="form-control" value={f.category} onChange={set("category")}>{CATS.map((z) => <option key={z}>{z}</option>)}</select></Field>
            <Field label="Scope"><select className="form-control" value={f.scope} onChange={set("scope")}><option>Domestic</option><option>International</option></select></Field>
            <Field label="Zone"><select className="form-control" value={f.zone} onChange={set("zone")}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select></Field>
            <Field label="Hotel stars"><select className="form-control" value={f.hotelStars} onChange={set("hotelStars")}>{[3, 4, 5].map((n) => <option key={n} value={n}>{n}★</option>)}</select></Field>
          </div>
        </FormSection>
        <FormSection icon="fa-solid fa-indian-rupee-sign" title="Pricing & duration">
          <div className="grid-3" style={{ gap: 14 }}>
            <Field label="Price (₹ / person)"><input type="number" min="1" className="form-control" value={f.price} onChange={set("price")} required /></Field>
            <Field label="Old price (₹)"><input type="number" min="0" className="form-control" value={f.oldPrice} onChange={set("oldPrice")} /></Field>
            <Field label="Discount label" hint="Auto-filled from prices if blank"><input className="form-control" value={f.discount} onChange={set("discount")} placeholder="21% OFF" /></Field>
            <Field label="Days"><input type="number" min="1" className="form-control" value={f.days} onChange={set("days")} required /></Field>
            <Field label="Nights"><input type="number" min="0" className="form-control" value={f.nights} onChange={set("nights")} required /></Field>
            <Field label="Rating"><input type="number" step="0.1" min="0" max="5" className="form-control" value={f.rating} onChange={set("rating")} /></Field>
          </div>
          <div className="toggle-group">
            <label className="toggle-row"><input type="checkbox" checked={f.featured} onChange={check("featured")} /><span><strong>Featured</strong><small>Shown in Trending &amp; Featured</small></span></label>
            <label className="toggle-row"><input type="checkbox" checked={f.trending} onChange={check("trending")} /><span><strong>Trending</strong><small>Highlighted as a bestseller</small></span></label>
          </div>
        </FormSection>
        <FormSection icon="fa-regular fa-image" title="Images">
          <ImageListField label="Package images (first is the cover)" required value={f.images} onChange={(v) => setF((x) => ({ ...x, images: v }))} />
        </FormSection>
        <FormSection icon="fa-regular fa-calendar-days" title="Dates & itinerary details">
          <div className="grid-2" style={{ gap: 14 }}>
            <Field label="Departure dates" hint="One per line, e.g. 12 Dec 2026"><textarea rows="4" className="form-control" value={f.availableDates} onChange={set("availableDates")} required /></Field>
            <Field label="Places covered" hint="One per line"><textarea rows="4" className="form-control" value={f.placesCovered} onChange={set("placesCovered")} /></Field>
            <Field label="Highlights" hint="One per line"><textarea rows="4" className="form-control" value={f.highlights} onChange={set("highlights")} /></Field>
            <Field label="Transport description"><textarea rows="4" className="form-control" value={f.transport} onChange={set("transport")} /></Field>
            <Field label="Inclusions" hint="One per line"><textarea rows="4" className="form-control" value={f.inclusions} onChange={set("inclusions")} /></Field>
            <Field label="Exclusions" hint="One per line"><textarea rows="4" className="form-control" value={f.exclusions} onChange={set("exclusions")} /></Field>
          </div>
        </FormSection>
        <div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAdv((s) => !s)}>{showAdv ? "▾" : "▸"} Advanced: hotel tiers, day-wise itinerary & reviews (JSON)</button>
          {showAdv && <textarea rows="12" className="form-control" style={{ fontFamily: "monospace", fontSize: 12, marginTop: 8 }} value={adv} onChange={(e) => setAdv(e.target.value)} />}
        </div>
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isNew ? "Create Package" : "Save Changes"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function Packages() {
  const { openModal, reloadCatalog } = useApp();
  const { data, error, reload } = useAdminList("/admin/packages");
  const dests = useAdminList("/admin/destinations");
  const run = useAction();
  const [q, setQ] = useState("");
  if (!data) return <Loading error={error} />;
  const list = data.filter((p) => `${p.title} ${p.destinationName} ${p.category} ${p.zone}`.toLowerCase().includes(q.toLowerCase()));

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? It disappears from the site and from users' wishlists.`)) return;
    if (await run(() => api.del(`/admin/packages/${p.id}`), "Package deleted")) { reload(); reloadCatalog(); }
  };
  const flip = async (p, key) => {
    if (await run(() => api.put(`/admin/packages/${p.id}`, { [key]: !p[key] }))) { reload(); reloadCatalog(); }
  };

  return (
    <>
      <PageHead title={`Packages (${data.length})`} subtitle="Create, edit and remove tour packages shown on the site."
        action={<button className="btn btn-primary btn-sm" onClick={() => openModal(<PackageForm destinations={dests.data || []} onSaved={reload} />)}>+ Add Package</button>} />
      <div style={{ marginBottom: 14 }}><SearchBox value={q} onChange={setQ} placeholder="Search title, destination, category…" /></div>
      <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
        <table className="data-table">
          <thead><tr><th>Package</th><th>Type</th><th>Price</th><th>Featured</th><th>Trending</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Img src={p.images[0]} alt="" style={{ width: 56, height: 42, borderRadius: 8, flexShrink: 0 }} />
                  <div><strong>{p.title}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.destinationName} · {p.durationLabel}</div></div></div></td>
                <td>{p.scope}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.category}</div></td>
                <td><strong>{money(p.price)}</strong></td>
                <td><input type="checkbox" checked={!!p.featured} onChange={() => flip(p, "featured")} /></td>
                <td><input type="checkbox" checked={!!p.trending} onChange={() => flip(p, "trending")} /></td>
                <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className="btn btn-outline btn-sm" onClick={() => openModal(<PackageForm pkg={p} destinations={dests.data || []} onSaved={reload} />)}>Edit</button>{" "}
                  <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6}>No packages match your search.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
