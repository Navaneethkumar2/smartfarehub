import { Component, useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { useApp } from "../../context/AppContext.jsx";

export function useAdminList(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => api.get(path).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)), [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

// Server-side paging + search for big tables: { items, total, page, size, loading, reload, setPage }.
export function useAdminPaged(path, q = "", size = 20) {
  const [state, setState] = useState({ items: null, total: 0, error: "" });
  const [page, setPage] = useState(1);
  const [term, setTerm] = useState(q);
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setTimeout(() => { setTerm(q); setPage(1); }, 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    let live = true;
    api.get(`${path}?page=${page}&size=${size}&q=${encodeURIComponent(term)}`)
      .then((d) => live && setState({ items: d.items, total: d.total, error: "" }))
      .catch((e) => live && setState((s) => ({ ...s, error: e.message })));
    return () => { live = false; };
  }, [path, page, size, term, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, page, size, setPage, reload, searching: q !== term };
}

export function Pager({ page, size, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (total <= size) return total ? <div className="pager"><span>{total} result{total === 1 ? "" : "s"}</span></div> : null;
  const from = (page - 1) * size + 1, to = Math.min(total, page * size);
  return (
    <div className="pager">
      <span>{from}–{to} of {total}</span>
      <div className="pager-btns">
        <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(1)} aria-label="First page"><i className="fa-solid fa-angles-left"></i></button>
        <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><i className="fa-solid fa-angle-left"></i> Prev</button>
        <span className="pager-now">Page {page} / {pages}</span>
        <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next <i className="fa-solid fa-angle-right"></i></button>
        <button className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(pages)} aria-label="Last page"><i className="fa-solid fa-angles-right"></i></button>
      </div>
    </div>
  );
}

export function Field({ label, hint, children, style }) {
  return (
    <div className="form-group" style={style}>
      <label className="form-label">{label}</label>
      {children}
      {hint && <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>{hint}</span>}
    </div>
  );
}

export function PageHead({ title, subtitle, action }) {
  return (
    <div className="adm-head">
      <div className="adm-head-text"><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action && <div className="adm-head-actions">{action}</div>}
    </div>
  );
}

export function Loading({ error }) {
  return <div className="panel-card"><p>{error || "Loading…"}</p></div>;
}

export function SearchBox({ value, onChange, placeholder = "Search…" }) {
  return <input className="form-control" style={{ maxWidth: 320 }} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />;
}

// Shared look for every admin add / edit dialog: branded header, scrolling body, optional live preview.
export function ModalShell({ title, subtitle, icon, aside, children }) {
  const { closeModal } = useApp();
  const kind = /^(add|new)( |:|$)/i.test(title) ? "add" : /^edit( |:|$)/i.test(title) ? "edit" : "other";
  const ico = icon || (kind === "add" ? "fa-solid fa-plus" : kind === "edit" ? "fa-solid fa-pen-to-square" : "fa-solid fa-sliders");
  const sub = subtitle ?? (kind === "add" ? "Fill in the details. It goes live on the site as soon as you save." : kind === "edit" ? "Update the details. Changes go live on the site when you save." : "");
  return (
    <div className={`adm-modal ${aside ? "has-aside" : ""}`}>
      <div className="adm-modal-head">
        <span className="adm-modal-ico"><i className={ico}></i></span>
        <div className="adm-modal-titles">
          {kind !== "other" && <span className="adm-modal-eyebrow">{kind === "add" ? "Add new" : "Editing"}</span>}
          <h3>{title}</h3>
          {sub && <p>{sub}</p>}
        </div>
        <button type="button" className="adm-modal-close" onClick={closeModal} aria-label="Close"><i className="fa-solid fa-xmark"></i></button>
      </div>
      <div className="adm-modal-main">
        <div className="adm-modal-body">{children}</div>
        {aside && <aside className="adm-aside">{aside}</aside>}
      </div>
    </div>
  );
}

// A titled card grouping related fields inside a long form.
export function FormSection({ icon, title, hint, children }) {
  return (
    <section className="form-card">
      <header className="form-card-head"><i className={icon}></i><span>{title}</span>{hint && <small>{hint}</small>}</header>
      <div className="form-card-body">{children}</div>
    </section>
  );
}

// Live preview panel shown beside a form. A crash inside a preview must never break the form itself.
class PreviewBoundary extends Component {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidUpdate(prev) { if (this.state.bad && prev.k !== this.props.k) this.setState({ bad: false }); }
  render() { return this.state.bad ? <p className="adm-preview-note">Preview unavailable for these values.</p> : this.props.children; }
}
export function Preview({ note, children, k }) {
  return (
    <div className="adm-preview">
      <div className="adm-preview-label"><span className="adm-live-dot"></span> Live preview</div>
      <div className="adm-preview-stage" aria-hidden="true"><PreviewBoundary k={k}>{children}</PreviewBoundary></div>
      {note && <p className="adm-preview-note">{note}</p>}
    </div>
  );
}

export const SWATCHES = { teal: "var(--accent-teal)", coral: "var(--accent-coral)", gold: "var(--accent-gold)", dark: "var(--bg-dark)" };
export function SwatchPicker({ value, onChange, options = Object.keys(SWATCHES) }) {
  return (
    <div className="swatches" role="radiogroup">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} className={`swatch ${value === o ? "is-on" : ""}`} onClick={() => onChange(o)}>
          <span style={{ background: SWATCHES[o] }}></span>{o}
        </button>
      ))}
    </div>
  );
}

// Runs an admin API call with toast feedback; returns true on success.
export function useAction() {
  const { showToast } = useApp();
  return useCallback(async (fn, okMessage) => {
    try {
      await fn();
      if (okMessage) showToast(okMessage, "success");
      return true;
    } catch (e) {
      showToast(e.message, "warn");
      return false;
    }
  }, [showToast]);
}

export const money = (n) => "₹" + Math.round(Number(n || 0)).toLocaleString("en-IN");
export const lines = (v) => (Array.isArray(v) ? v.join("\n") : v || "");

// ---------- image inputs: an image URL *or* an uploaded file (choosing one disables the other) ----------
export const isUploaded = (v) => typeof v === "string" && v.startsWith("/uploads/");

export function ImageField({ label = "Image", value = "", onChange, required = false, hint, style }) {
  const run = useAction();
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const uploaded = isUploaded(value);
  const hasUrl = !!value && !uploaded;
  const send = async (file) => {
    if (!file) return;
    setBusy(true);
    let url = "";
    const ok = await run(async () => { url = await api.upload(file); }, "Image uploaded");
    setBusy(false);
    if (ok) onChange(url);
  };
  const pick = (e) => { const f = e.target.files?.[0]; e.target.value = ""; send(f); };
  const locked = hasUrl || busy;
  return (
    <Field label={label} hint={hint || (required ? "Paste an image URL or upload a file. One of them is required." : "Paste an image URL or upload a file (optional).")} style={style}>
      <div className={`img-box ${over ? "is-over" : ""}`}
        onDragOver={(e) => { if (!locked && !uploaded) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { setOver(false); if (locked || uploaded) return; e.preventDefault(); send(e.dataTransfer.files?.[0]); }}>
        <div className="img-thumb">
          {value ? <img src={value} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} onLoad={(e) => { e.currentTarget.style.display = ""; }} /> : <i className="fa-regular fa-image"></i>}
        </div>
        <div className="img-controls">
          <input className="form-control" placeholder="Paste an image URL (https://…)" value={uploaded ? "" : value} disabled={uploaded || busy}
            onChange={(e) => onChange(e.target.value)} required={required && !uploaded} />
          <span className="img-or">or</span>
          {uploaded ? (
            <div className="img-file">
              <i className="fa-solid fa-circle-check"></i>
              <span title={value}>{value.split("/").pop()}</span>
              <button type="button" className="img-remove" onClick={() => onChange("")} aria-label="Remove uploaded image"><i className="fa-solid fa-xmark"></i> Remove</button>
            </div>
          ) : (
            <label className={`img-upload ${locked ? "is-disabled" : ""}`} title={hasUrl ? "Clear the image URL to upload a file instead" : "Choose a file or drop it here"}>
              <i className={`fa-solid ${busy ? "fa-spinner fa-spin" : "fa-cloud-arrow-up"}`}></i> {busy ? "Uploading…" : "Upload or drop file"}
              <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" disabled={locked} onChange={pick} hidden />
            </label>
          )}
        </div>
      </div>
    </Field>
  );
}

// A list of images (first = cover); every row is its own URL-or-upload field. Value is one URL per line.
export function ImageListField({ label = "Images", value = "", onChange, required = false }) {
  const urls = String(value || "").split("\n").map((x) => x.trim());
  const rows = urls.length ? urls : [""];
  const emit = (arr) => onChange(arr.join("\n"));
  return (
    <div className="form-group" style={{ gridColumn: "1/-1" }}>
      <label className="form-label">{label}</label>
      <div style={{ display: "grid", gap: 10 }}>
        {rows.map((u, i) => (
          <div key={i} className="img-list-row">
            <ImageField label={i === 0 ? "Cover image" : `Image ${i + 1}`} value={u} required={required && i === 0}
              onChange={(v) => emit(rows.map((x, k) => (k === i ? v : x)))} />
            {rows.length > 1 && <button type="button" className="img-row-del" title="Remove this image" aria-label="Remove this image" onClick={() => emit(rows.filter((_, k) => k !== i))}><i className="fa-solid fa-trash"></i></button>}
          </div>
        ))}
      </div>
      <button type="button" className="mini-add" style={{ marginTop: 8 }} onClick={() => emit([...rows, ""])}><i className="fa-solid fa-plus"></i> Add another image</button>
    </div>
  );
}
