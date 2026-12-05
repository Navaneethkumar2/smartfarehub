import { useCallback, useEffect, useState } from "react";
import { api } from "../../api.js";
import { useApp } from "../../context/AppContext.jsx";
import Img from "../../components/Img.jsx";
import { filterPackages, homeDestinationCards, iconClass } from "../../components/Sections.jsx";
import { PackageForm } from "./Packages.jsx";
import { DestinationForm } from "./Destinations.jsx";
import { Field, FormSection, ImageField, Loading, ModalShell, PageHead, Preview, SwatchPicker, useAction } from "./common.jsx";
import { DEFAULT_ICON, ICON_CHOICES, inferMode, linkOptions, resolveLink, stripArrow, suggestIcon } from "./cardHelpers.js";
import { CardPreview, ExperiencePreview } from "./previews.jsx";

const PAGE_LABELS = { home: "Home Page", domestic: "Domestic Page", international: "International Page", destinations: "Destinations Page", packages: "Tour Packages Page", customize: "Plan Custom Trip Page" };
const TYPE_LABELS = {
  hero: "Hero banner", block: "Page section", destinations: "Destinations", cards: "Card grid", packages: "Packages", scopeTabs: "Domestic / International tabs",
  offers: "Offers", experiences: "Experiences", testimonials: "Testimonials", text: "Text banner",
};
const PACKAGE_SOURCES = [["trending", "Trending & featured"], ["all", "All packages"], ["Domestic", "Domestic only"], ["International", "International only"], ["Family", "Family"], ["Honeymoon", "Honeymoon"], ["Adventure", "Adventure"], ["Group", "Group"], ["Weekend", "Weekend"]];

// field: [key, label, kind, extra]  kind: text | textarea | number | select(extra = options)
const ITEM_SCHEMAS = {
  cards: [["title", "Card name"], ["text", "Description", "textarea"], ["icon", "Icon", "icon"], ["color", "Accent colour", "select", ["teal", "coral", "gold", "dark"]], ["image", "Card image (shows an image card instead of an icon)", "image"], ["linkLabel", "Link text", "linkLabel"], ["link", "Link to", "link"]],
  offers: [["badge", "Badge"], ["title", "Title"], ["desc", "Description", "textarea"], ["code", "Promo code"], ["theme", "Colour theme", "select", ["offer-dark", "offer-coral", "offer-teal"]], ["link", "Link", "text", "/packages?category=Family"]],
  experiences: [["title", "Title"], ["location", "Location"], ["duration", "Duration"], ["price", "Price (₹)", "number"], ["rating", "Rating", "number"], ["tag", "Tag"], ["image", "Image", "image", { required: true }]],
  testimonials: [["name", "Name"], ["trip", "Trip"], ["rating", "Rating (1-5)", "number"], ["quote", "Quote", "textarea"], ["avatar", "Initials"]],
  hero: [["title", "Title"], ["subtitle", "Subtitle"], ["tag", "Tag"], ["price", "From price (text)", "text", "₹24,999"], ["pkgId", "Linked package id"], ["image", "Slide image", "image", { required: true }]],
};
const STRING_LISTS = { categories: "Category", zones: "Region", cities: "Departure city" };
Object.assign(ITEM_SCHEMAS, {
  categories: [["name", "Category name"]], zones: [["name", "Region name"]], cities: [["name", "City"]],
  hotels: [["name", "Name (shown in the form and saved with requests)"], ["title", "Card title"], ["text", "Description"], ["badge", "Badge text"], ["badgeColor", "Badge colour", "select", ["teal", "coral", "gold", "dark"]], ["mult", "Price multiplier (1 = base rate)", "number"]],
  transports: [["name", "Name"], ["title", "Card title"], ["text", "Description"], ["cost", "Cost per day (₹)", "number"]],
  meals: [["value", "Extra cost per person per night (₹)", "number"], ["label", "Label"]],
  customDestinations: [["name", "Destination name"], ["basePerDay", "Base cost per person per day (₹)", "number"]],
  customActivities: [["name", "Activity name"], ["price", "Price (₹)", "number"]],
});
const REAL_DATA = ["destinations", "packages", "scopeTabs"];
const slug = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";

function IconBtn({ icon, title, onClick, danger, disabled }) {
  return (
    <button type="button" className={`ab ${danger ? "ab-danger" : ""}`} title={title} aria-label={title} onClick={onClick} disabled={disabled}>
      <i className={icon}></i>
    </button>
  );
}

// ---------- forms ----------
function ItemForm({ type, item, onSave }) {
  const { closeModal, catalog } = useApp();
  const schema = ITEM_SCHEMAS[type];
  const categories = [...new Set((catalog.pages?.packages?.sections || []).flatMap((s) => s.lists?.categories || []))];
  const cats = categories.length ? categories : ["Family", "Honeymoon", "Adventure", "Group", "Weekend"];
  const isCards = type === "cards";
  const [f, setF] = useState(() => (item ? { ...item, ...(isCards ? { linkMode: inferMode(item, cats) } : {}) } : isCards ? { linkMode: "auto" } : {}));
  const [iconTouched, setIconTouched] = useState(!!item?.icon);
  const [err, setErr] = useState("");
  const setK = (k, v) => setF((x) => ({ ...x, [k]: v }));

  // card name -> icon (until the admin picks an icon by hand)
  const onTitle = (v) => setF((x) => ({ ...x, title: v, ...(isCards && !iconTouched ? { icon: suggestIcon(v) } : {}) }));
  const submit = (e) => {
    e.preventDefault();
    for (const [k, label, kind, extra] of schema) if (kind === "image" && extra?.required && !f[k]) return setErr(`${label}: add an image URL or upload a file.`);
    const out = { ...f };
    for (const [k, , kind] of schema) if (kind === "number" && out[k] !== undefined && out[k] !== "") out[k] = Number(out[k]);
    if (isCards) {
      out.icon = out.icon || suggestIcon(out.title) || DEFAULT_ICON;
      out.linkLabel = stripArrow(out.linkLabel || "");
      out.link = resolveLink(out.linkMode || "auto", out.title, out.customLink ?? out.link, cats) || "/packages";
      delete out.customLink;
    }
    if (["customDestinations", "customActivities"].includes(type) && !out.id) out.id = `${type === "customActivities" ? "act" : "dest"}-${Date.now()}`;
    if ((type === "offers" || type === "experiences") && !out.id) out.id = `${type}-${Date.now()}`;
    onSave(out);
    closeModal();
  };

  const field = ([k, label, kind = "text", extra]) => {
    if (kind === "image") return <ImageField key={k} label={label} value={f[k] || ""} onChange={(v) => setK(k, v)} required={!!extra?.required} />;
    if (kind === "icon") {
      const icon = f.icon || (f.title ? suggestIcon(f.title) : "");
      return (
        <Field key={k} label={label} hint="Chosen automatically from the card name. Pick another one below or type a Font Awesome name.">
          <div className="icon-picker">
            <div className="icon-picker-top">
              <span className="icon-picker-now"><i className={iconClass(icon || DEFAULT_ICON)}></i></span>
              <input className="form-control" value={f.icon ?? ""} placeholder={f.title ? suggestIcon(f.title) : "fa-heart"} onChange={(e) => { setIconTouched(!!e.target.value); setK("icon", e.target.value); }} />
              {iconTouched && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setIconTouched(false); setK("icon", suggestIcon(f.title)); }}><i className="fa-solid fa-wand-magic-sparkles"></i> Auto</button>}
            </div>
            <div className="icon-grid">
              {ICON_CHOICES.map((ic) => (
                <button key={ic} type="button" title={ic.replace("fa-", "")} className={`icon-choice ${icon === ic ? "is-on" : ""}`} onClick={() => { setIconTouched(true); setK("icon", ic); }}><i className={iconClass(ic)}></i></button>
              ))}
            </div>
          </div>
        </Field>
      );
    }
    if (kind === "linkLabel") {
      const label2 = stripArrow(f.linkLabel || "");
      return (
        <Field key={k} label={label} hint="Type the text only. The moving arrow is added automatically.">
          <input className="form-control" value={f.linkLabel ?? ""} placeholder="Explore Family Deals" onChange={(e) => setK("linkLabel", e.target.value)} />
          {label2 && <span className="link-more" style={{ marginTop: 6, color: "var(--accent-coral)", fontWeight: 700, fontSize: 13 }}>{label2}<i className="fa-solid fa-arrow-right link-arrow"></i></span>}
        </Field>
      );
    }
    if (kind === "link") {
      const mode = f.linkMode || "auto";
      const target = resolveLink(mode, f.title, f.customLink ?? f.link, cats);
      return (
        <Field key={k} label={label} hint={mode === "custom" ? "Internal path (/packages?category=Family) or a full https:// link." : `Opens: ${target || "—"}`}>
          <select className="form-control" value={mode} onChange={(e) => setK("linkMode", e.target.value)}>{linkOptions(cats).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          {mode === "custom" && <input className="form-control" style={{ marginTop: 8 }} value={f.customLink ?? f.link ?? ""} placeholder="/packages?category=Family or https://…" onChange={(e) => setK("customLink", e.target.value)} />}
        </Field>
      );
    }
    if (kind === "select" && ["color", "badgeColor"].includes(k)) return <Field key={k} label={label}><SwatchPicker value={f[k] ?? extra[0]} options={extra} onChange={(v) => setK(k, v)} /></Field>;
    return (
      <Field key={k} label={label} hint={kind === "text" && extra ? extra : undefined}>
        {kind === "textarea" ? <textarea rows="3" className="form-control" value={f[k] ?? ""} onChange={(e) => setK(k, e.target.value)} />
          : kind === "select" ? <select className="form-control" value={f[k] ?? extra[0]} onChange={(e) => setK(k, e.target.value)}>{extra.map((o) => <option key={o}>{o}</option>)}</select>
            : <input type={kind === "number" ? "number" : "text"} step={kind === "number" ? "any" : undefined} className="form-control" value={f[k] ?? ""} onChange={(e) => (k === "title" ? onTitle(e.target.value) : setK(k, e.target.value))} />}
      </Field>
    );
  };

  const GROUPS = isCards
    ? [["fa-solid fa-pen-nib", "Card content", ["title", "text"]], ["fa-solid fa-palette", "Look", ["icon", "color", "image"]], ["fa-solid fa-link", "Link", ["linkLabel", "link"]]]
    : [["fa-solid fa-list-check", "Details", schema.map((x) => x[0])]];
  const aside = isCards ? <Preview k={JSON.stringify(f)} note="Updates as you type. The icon is replaced by the image when you add one."><CardPreview f={f} /></Preview>
    : type === "experiences" ? <Preview k={JSON.stringify(f)}><ExperiencePreview f={f} /></Preview> : null;
  const noun = type === "hero" ? "slide" : type === "cards" ? "card" : type.replace(/s$/, "");

  return (
    <ModalShell title={`${item ? "Edit" : "Add"} ${noun}`} aside={aside}>
      <form onSubmit={submit} className="adm-form">
        {GROUPS.map(([icon, title, keys]) => (
          <FormSection key={title} icon={icon} title={title}>
            {schema.filter((x) => keys.includes(x[0])).map(field)}
          </FormSection>
        ))}
        {err && <div className="form-error"><i className="fa-solid fa-circle-exclamation"></i> {err}</div>}
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{item ? "Save changes" : "Add " + noun}</button>
        </div>
      </form>
    </ModalShell>
  );
}

function SectionSettings({ section, onSave, isNew }) {
  const { closeModal } = useApp();
  const [f, setF] = useState(section);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    onSave({ ...f, limit: f.limit ? Number(f.limit) : f.limit, columns: f.columns ? Number(f.columns) : f.columns });
    closeModal();
  };
  const t = section.type;
  if (t === "block") {
    return (
      <ModalShell title={`Edit section: ${section.title}`}>
        <form onSubmit={submit} className="adm-form">
          <Field label="Section heading shown on the page"><input className="form-control" value={f.title || ""} onChange={set("title")} required /></Field>
          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </ModalShell>
    );
  }
  return (
    <ModalShell title={isNew ? "New section" : `Edit section: ${section.title || TYPE_LABELS[t]}`}>
      <form onSubmit={submit} className="adm-form">
        <Field label="Small label above the title" hint="e.g. ✦ Destination Discovery"><input className="form-control" value={f.eyebrow || ""} onChange={set("eyebrow")} /></Field>
        <Field label="Section title"><input className="form-control" value={f.title || ""} onChange={set("title")} required /></Field>
        <Field label="Subtitle"><textarea rows="2" className="form-control" value={f.subtitle || ""} onChange={set("subtitle")} /></Field>
        {t === "text" && <Field label="Body text"><textarea rows="4" className="form-control" value={f.body || ""} onChange={set("body")} /></Field>}
        {t === "text" && <ImageField label="Image" value={f.image || ""} onChange={(v) => setF((x) => ({ ...x, image: v }))} />}
        <div className="grid-2" style={{ gap: 12 }}>
          <Field label="Button text"><input className="form-control" value={f.ctaLabel || ""} onChange={set("ctaLabel")} placeholder="View All →" /></Field>
          <Field label="Button link"><input className="form-control" value={f.ctaLink || ""} onChange={set("ctaLink")} placeholder="/packages" /></Field>
        </div>
        <div className="grid-3" style={{ gap: 12 }}>
          <Field label="Background"><select className="form-control" value={f.bg || "plain"} onChange={set("bg")}><option value="plain">Plain</option><option value="soft">Tinted</option></select></Field>
          {t === "packages" && <Field label="Show"><select className="form-control" value={f.source || "trending"} onChange={set("source")}>{PACKAGE_SOURCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>}
          {["packages", "destinations", "scopeTabs"].includes(t) && <Field label={t === "scopeTabs" ? "Cards per tab" : "Max cards"}><input type="number" min="1" max="24" className="form-control" value={f.limit || ""} onChange={set("limit")} /></Field>}
          {t === "cards" && <Field label="Columns"><select className="form-control" value={f.columns || 3} onChange={set("columns")}><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></Field>}
        </div>
        <div className="form-actions">
          <span className="form-actions-note"><i className="fa-solid fa-bolt"></i> Goes live on save</span>
          <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isNew ? "Add section" : "Save"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

function AddSectionPicker({ onPick, missing = [], onRestore }) {
  const { closeModal } = useApp();
  const options = [
    ["cards", "fa-solid fa-table-cells-large", "Card grid", "Icon or image cards with a title, text and link — like “Tours for Every Travel Mood”."],
    ["text", "fa-solid fa-align-left", "Text banner", "A heading, paragraph, optional image and a button."],
    ["packages", "fa-solid fa-suitcase-rolling", "Package list", "Tour package cards filtered by trending, scope or category."],
    ["destinations", "fa-solid fa-map-location-dot", "Popular destinations", "Destination cards for destinations marked popular."],
  ];
  return (
    <ModalShell title="Add a new section">
      <div style={{ display: "grid", gap: 10 }}>
        {options.map(([type, ic, name, desc]) => (
          <button key={type} type="button" className="choice-card" style={{ textAlign: "left", display: "flex", gap: 14, alignItems: "center" }} onClick={() => { closeModal(); onPick(type); }}>
            <span style={{ width: 42, height: 42, borderRadius: 12, background: "var(--accent-coral-soft)", color: "var(--accent-coral)", display: "grid", placeItems: "center", flexShrink: 0 }}><i className={ic}></i></span>
            <span><strong>{name}</strong><span style={{ display: "block", fontSize: 12.5, color: "var(--text-secondary)" }}>{desc}</span></span>
          </button>
        ))}
        {missing.length > 0 && <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-muted)", marginTop: 8 }}>Restore a removed original section</div>}
        {missing.map((m) => (
          <button key={m.id} type="button" className="choice-card" style={{ textAlign: "left" }} onClick={() => { closeModal(); onRestore(m); }}>
            <strong><i className="fa-solid fa-rotate-left"></i> {m.type === "hero" ? "Hero slides" : m.title}</strong>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}

function BannerEditor({ page, banner, onSave }) {
  const [f, setF] = useState(banner);
  useEffect(() => setF(banner), [banner]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const dirty = JSON.stringify(f) !== JSON.stringify(banner);
  return (
    <div className="panel-card" style={{ marginBottom: 20 }}>
      <h3 style={{ fontSize: 17, marginBottom: 12 }}><i className="fa-regular fa-image"></i> {page === "home" ? "Hero headline" : "Page banner"}</h3>
      {page === "home" ? (
        <div className="grid-2" style={{ gap: 12 }}>
          <Field label="Headline"><input className="form-control" value={f.headline || ""} onChange={set("headline")} /></Field>
          <Field label="Highlighted word (orange)"><input className="form-control" value={f.highlight || ""} onChange={set("highlight")} /></Field>
          <Field label="Sub-headline" style={{ gridColumn: "1/-1" }}><input className="form-control" value={f.subline || ""} onChange={set("subline")} /></Field>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Title"><input className="form-control" value={f.title || ""} onChange={set("title")} /></Field>
          <Field label="Description"><textarea rows="2" className="form-control" value={f.subtitle || ""} onChange={set("subtitle")} /></Field>
        </div>
      )}
      <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
        <button className="btn btn-primary btn-sm" disabled={!dirty} onClick={() => onSave(f)}>Save {page === "home" ? "headline" : "banner"}</button>
      </div>
    </div>
  );
}

// ---------- mini cards ----------
function MiniCard({ image, icon, title, sub, onEdit, onDelete }) {
  return (
    <div className="mini-card">
      {image ? <Img src={image} alt="" style={{ width: 52, height: 40, borderRadius: 8, flexShrink: 0 }} />
        : <span className="mini-ico"><i className={iconClass(icon || "fa-star")}></i></span>}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="mini-title">{title || "Untitled"}</div>
        {sub && <div className="mini-sub">{sub}</div>}
      </div>
      {onEdit && <IconBtn icon="fa-solid fa-pen" title="Edit" onClick={onEdit} />}
      {onDelete && <IconBtn icon="fa-solid fa-trash" title="Delete" danger onClick={onDelete} />}
    </div>
  );
}

export default function PageManager({ page }) {
  const { catalog, openModal, reloadCatalog } = useApp();
  const run = useAction();
    const [cfg, setCfg] = useState(null);
  const [content, setContent] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [c, ct] = await Promise.all([api.get(`/admin/pages/${page}`), api.get("/admin/content")]);
      setCfg(c); setContent(ct); setError("");
    } catch (e) { setError(e.message); }
  }, [page]);
  useEffect(() => { setCfg(null); load(); }, [load]);

  if (!cfg || !content) return <Loading error={error} />;

  const persist = async (next, msg = "Saved — live on the site") => {
    const ok = await run(async () => {
      const saved = await api.put(`/admin/pages/${page}`, { banner: next.banner, sections: next.sections });
      setCfg(saved);
    }, msg);
    if (ok) reloadCatalog();
  };
  const patchSection = (id, patch, msg) => persist({ ...cfg, sections: cfg.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) }, msg);
  const move = (idx, dir) => {
    const arr = [...cfg.sections];
    const j = idx + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    persist({ ...cfg, sections: arr }, "Section moved");
  };
  const removeSection = (s) => {
    if (!window.confirm(`Delete the section "${s.title || TYPE_LABELS[s.type]}" from this page? It disappears from the website. You can restore it later with “+ Add new section”.`)) return;
    persist({ ...cfg, sections: cfg.sections.filter((x) => x.id !== s.id) }, "Section removed");
  };
  const reset = async () => {
    if (!window.confirm("Reset this page to the original layout? All your section changes on this page will be lost.")) return;
    if (await run(async () => setCfg(await api.del(`/admin/pages/${page}`)), "Page reset to default")) reloadCatalog();
  };
  const addSection = (type) => {
    const base = { type, enabled: true, bg: "plain", eyebrow: "", title: "", subtitle: "", ctaLabel: "", ctaLink: "" };
    const extra = type === "cards" ? { columns: 3, items: [] } : type === "packages" ? { source: "trending", limit: 3 } : type === "destinations" ? { limit: 4 } : { body: "" };
    openModal(<SectionSettings isNew section={{ ...base, ...extra }} onSave={(s) => persist({ ...cfg, sections: [...cfg.sections, { ...s, id: `${slug(s.title)}-${Math.random().toString(36).slice(2, 6)}` }] }, "Section added")} />);
  };

  // item helpers (inline cards live in the page config; shared content lives in site content)
  const itemType = (s) => (s.type === "hero" ? "hero" : s.type);
  const getItems = (s) => (s.contentKey ? content[s.contentKey] || [] : s.items || []);
  const saveItems = async (s, items, msg) => {
    if (s.contentKey) {
      const ok = await run(async () => { await api.put(`/admin/content/${s.contentKey}`, { data: items }); setContent((c) => ({ ...c, [s.contentKey]: items })); }, msg);
      if (ok) reloadCatalog();
    } else patchSection(s.id, { items }, msg);
  };
  const editItem = (s, idx) => {
    const items = getItems(s);
    openModal(<ItemForm type={itemType(s)} item={idx === null ? null : items[idx]} onSave={(it) => saveItems(s, idx === null ? [...items, it] : items.map((x, i) => (i === idx ? it : x)), idx === null ? "Item added" : "Item updated")} />);
  };
  const deleteItem = (s, idx) => {
    if (!window.confirm("Delete this item?")) return;
    saveItems(s, getItems(s).filter((_, i) => i !== idx), "Item deleted");
  };

  // real-data helpers
  const destDelete = async (d) => {
    if (!window.confirm(`Delete destination "${d.name}" from the whole site (Destinations page too)?`)) return;
    if (await run(() => api.del(`/admin/destinations/${d.id}`), "Destination deleted")) reloadCatalog();
  };
  const pkgDelete = async (p) => {
    if (!window.confirm(`Delete package "${p.title}" from the whole site? It is also removed from wishlists.`)) return;
    if (await run(() => api.del(`/admin/packages/${p.id}`), "Package deleted")) reloadCatalog();
  };
  const addDest = () => openModal(<DestinationForm defaults={{ popular: true }} onSaved={() => {}} />);
  const addPkg = (defaults = {}) => openModal(<PackageForm defaults={defaults} destinations={catalog.destinations} onSaved={() => {}} />);

  const renderBlock = (s) => {
    const lists = s.lists || {};
    const panel = (key, title, sub, opts = {}) => {
      const isStr = !!STRING_LISTS[key];
      const raw = opts.content ? content[key] || [] : lists[key] || [];
      const items = isStr ? raw.map((x) => ({ name: x })) : raw;
      const save = async (arr, msg) => {
        const out = isStr ? arr.map((x) => x.name) : arr;
        if (opts.content) {
          const ok = await run(async () => { await api.put(`/admin/content/${key}`, { data: out }); setContent((c) => ({ ...c, [key]: out })); }, msg);
          if (ok) reloadCatalog();
        } else patchSection(s.id, { lists: { ...lists, [key]: out } }, msg);
      };
      const edit = (idx) => openModal(<ItemForm type={key} item={idx === null ? null : items[idx]} onSave={(it) => save(idx === null ? [...items, it] : items.map((x, i) => (i === idx ? it : x)), idx === null ? "Added" : "Updated")} />);
      const del = (idx) => { if (window.confirm("Delete this item?")) save(items.filter((_, i) => i !== idx), "Deleted"); };
      return (
        <div className="sub-panel" key={key}>
          <h4 className="sub-title">{title} <span className="badge badge-dark">{items.length}</span></h4>
          <div className="mini-grid">{items.map((it, i) => <MiniCard key={i} icon={opts.icon || "fa-tag"} title={it.title || it.name || it.label} sub={sub(it)} onEdit={() => edit(i)} onDelete={() => del(i)} />)}</div>
          {!items.length && <p className="mini-empty">Nothing here yet.</p>}
          <AddBtn label={`Add ${opts.noun || "item"}`} onClick={() => edit(null)} />
        </div>
      );
    };
    const note = (t) => <div className="mini-text"><i className="fa-solid fa-circle-info"></i> {t}</div>;
    const pkgScope = page === "domestic" ? "Domestic" : page === "international" ? "International" : null;
    switch (s.block) {
      case "filters":
        return page === "destinations"
          ? <>{panel("zones", "Region tabs", () => "", { icon: "fa-map", noun: "region" })}{note("Also contains the search box and the country / state filters.")}</>
          : <>{panel("categories", "Package categories", () => "", { icon: "fa-layer-group", noun: "category" })}{panel("zones", "Regions", () => "", { icon: "fa-map", noun: "region" })}{note("Also contains the budget slider, duration, departure month and hotel rating filters.")}</>;
      case "results": {
        const pkgs = catalog.packages.filter((p) => !pkgScope || p.scope === pkgScope);
        return (
          <>
            <div className="mini-grid">{pkgs.map((p) => <MiniCard key={p.id} image={p.images[0]} title={p.title} sub={`${p.scope} · ${p.category} · ₹${p.price.toLocaleString("en-IN")}`} onEdit={() => openModal(<PackageForm pkg={p} destinations={catalog.destinations} onSaved={() => {}} />)} onDelete={() => pkgDelete(p)} />)}</div>
            {!pkgs.length && <p className="mini-empty">No packages yet.</p>}
            <AddBtn label="Add package" onClick={() => addPkg(pkgScope ? { scope: pkgScope } : {})} />
          </>
        );
      }
      case "cards":
        return (
          <>
            <div className="mini-grid">{catalog.destinations.map((d) => <MiniCard key={d.id} image={d.image} title={d.name} sub={`${d.zone} · From ${d.avgBudget}`} onEdit={() => openModal(<DestinationForm dest={d} onSaved={() => {}} />)} onDelete={() => destDelete(d)} />)}</div>
            <AddBtn label="Add destination" onClick={addDest} />
          </>
        );
      case "trip":
        return <>{panel("cities", "Departure cities", () => "", { icon: "fa-city", noun: "city" })}{panel("customDestinations", "Destinations to choose from", (d) => `₹${Number(d.basePerDay).toLocaleString("en-IN")} / person / day`, { content: true, icon: "fa-location-dot", noun: "destination" })}{note("Also contains the start date and trip-duration fields.")}</>;
      case "travellers": return note("Adults and children counters used by the cost estimate.");
      case "hotel":
        return <>{panel("hotels", "Hotel types", (h) => `${h.text || ""} · ×${h.mult}${h.badge ? " · " + h.badge : ""}`, { icon: "fa-hotel", noun: "hotel type" })}{panel("meals", "Meal plans", (m) => `+₹${m.value} / person / night`, { icon: "fa-utensils", noun: "meal plan" })}</>;
      case "transport":
        return <>{panel("transports", "Transport options", (t) => `${t.text || ""} · ₹${Number(t.cost).toLocaleString("en-IN")}/day`, { icon: "fa-car-side", noun: "transport" })}{note("Also contains the “include roundtrip flights” option.")}</>;
      case "activities":
        return panel("customActivities", "Add-on activities", (a) => `₹${Number(a.price).toLocaleString("en-IN")}`, { content: true, icon: "fa-person-hiking", noun: "activity" });
      case "contact": return note("Name, phone, email, occasion and special requests. Everything a customer submits appears under Custom Requests.");
      case "estimator": return note("The live cost summary and the Submit Custom Trip Request button. If hidden, a plain submit button is shown under the form.");
      default: return null;
    }
  };

  const renderBody = (s) => {
    if (s.type === "destinations") {
      const list = homeDestinationCards(catalog.destinations, s.limit || 8);
      return (
        <>
          <div className="mini-grid">{list.map((c) => c.kind === "zone"
            ? <MiniCard key={c.key} image={c.d.image} title={`Explore ${c.zone}`} sub={`Region card · ${c.count}+ Tours · opens all ${c.zone} destinations`} />
            : <MiniCard key={c.key} image={c.d.image} title={c.d.name} sub={`${c.d.scope} · ${c.d.zone} · From ${c.d.avgBudget}`} onEdit={() => openModal(<DestinationForm dest={c.d} onSaved={() => {}} />)} onDelete={() => destDelete(c.d)} />)}</div>
          {!list.length && <p className="mini-empty">No popular destinations yet.</p>}
          <AddBtn label="Add destination" onClick={addDest} />
          <p className="mini-note">Shows 8 cards: 4 region cards (North, South, West, East India — each opens all destinations of that region and shows how many there are) + the 2 newest popular Domestic and 2 newest popular International destinations. Adding a new popular destination replaces the oldest one in its group. Manage all destinations on the Destinations tab.</p>
        </>
      );
    }
    if (s.type === "packages" || s.type === "scopeTabs") {
      const n = s.limit || (s.type === "scopeTabs" ? 3 : 6);
      const list = s.type === "packages" ? filterPackages(catalog.packages, s.source).slice(0, n)
        : [...catalog.packages.filter((p) => p.scope === "International").slice(0, n), ...catalog.packages.filter((p) => p.scope === "Domestic").slice(0, n)];
      return (
        <>
          <div className="mini-grid">{list.map((p) => <MiniCard key={p.id} image={p.images[0]} title={p.title} sub={`${p.scope} · ₹${p.price.toLocaleString("en-IN")}`} onEdit={() => openModal(<PackageForm pkg={p} destinations={catalog.destinations} onSaved={() => {}} />)} onDelete={() => pkgDelete(p)} />)}</div>
          {!list.length && <p className="mini-empty">No packages match this section.</p>}
          <AddBtn label="Add package" onClick={() => addPkg(s.source === "Domestic" || s.source === "International" ? { scope: s.source } : s.source === "trending" ? { trending: true } : ["Family", "Honeymoon", "Adventure", "Group", "Weekend"].includes(s.source) ? { category: s.source } : {})} />
        </>
      );
    }
    if (s.type === "block") return renderBlock(s);
    if (s.type === "text") {
      return <div className="mini-text">{s.body || <em>No body text yet — use the pencil to edit.</em>}</div>;
    }
    const items = getItems(s);
    return (
      <>
        <div className="mini-grid">
          {items.map((it, i) => (
            <MiniCard key={i} image={it.image} icon={it.icon || (s.type === "testimonials" ? "fa-quote-left" : "fa-tag")} title={it.title || it.name}
              sub={it.text || it.desc || it.quote || it.location || it.subtitle} onEdit={() => editItem(s, i)} onDelete={() => deleteItem(s, i)} />
          ))}
        </div>
        {!items.length && <p className="mini-empty">No items yet.</p>}
        <AddBtn label={s.type === "hero" ? "Add slide" : "Add card"} onClick={() => editItem(s, null)} />
      </>
    );
  };

  return (
    <>
      <PageHead title={PAGE_LABELS[page]} subtitle="Every change saves instantly and goes live on the site. Use the icons to edit, delete, reorder or hide."
        action={<div className="adm-btns">
          <button className="btn btn-outline btn-sm" onClick={reset} disabled={!cfg.custom}>Reset to default</button>
          <button className="btn btn-primary btn-sm" onClick={() => openModal(<AddSectionPicker onPick={addSection} missing={(cfg.defaults || []).filter((d) => !cfg.sections.some((x) => x.id === d.id))} onRestore={(d) => persist({ ...cfg, sections: [...cfg.sections, d] }, "Section restored")} />)}>+ Add new section</button>
        </div>} />
      <BannerEditor page={page} banner={cfg.banner} onSave={(banner) => persist({ ...cfg, banner }, "Saved — live on the site")} />

      {cfg.sections.length === 0 && <div className="panel-card" style={{ marginBottom: 16 }}><p>This page has no sections. Use “+ Add new section” to add or restore some.</p></div>}
      <div className="pm-list">
        {cfg.sections.map((s, idx) => {
          const hero = s.type === "hero";
          return (
            <section key={s.id} className="panel-card" style={{ opacity: s.enabled === false ? 0.6 : 1 }}>
              <div className="pm-head">
                <div className="pm-head-text">
                  <span className="badge badge-gold" style={{ marginBottom: 4 }}>{TYPE_LABELS[s.type] || s.type}</span>
                  <h3 style={{ fontSize: 18 }}>{hero ? "Hero slides" : s.title || "Untitled section"} {s.enabled === false && <span className="badge badge-dark">Hidden</span>}</h3>
                  {s.subtitle && !hero && s.type !== "block" && <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>{s.subtitle}</div>}
                </div>
                <div className="pm-actions">
                  <IconBtn icon="fa-solid fa-arrow-up" title="Move up" onClick={() => move(idx, -1)} disabled={idx === 0} />
                  <IconBtn icon="fa-solid fa-arrow-down" title="Move down" onClick={() => move(idx, 1)} disabled={idx === cfg.sections.length - 1} />
                  <IconBtn icon={s.enabled === false ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"} title={s.enabled === false ? "Show on site" : "Hide from site"} onClick={() => patchSection(s.id, { enabled: s.enabled === false }, s.enabled === false ? "Section shown" : "Section hidden")} />
                  {!hero && <IconBtn icon="fa-solid fa-pen" title="Edit section" onClick={() => openModal(<SectionSettings section={s} onSave={(next) => patchSection(s.id, next, "Section updated")} />)} />}
                  <IconBtn icon="fa-solid fa-trash" title="Delete section" danger onClick={() => removeSection(s)} />
                </div>
              </div>
              {renderBody(s)}
            </section>
          );
        })}
      </div>
    </>
  );
}

function AddBtn({ label, onClick }) {
  return <button type="button" className="mini-add" onClick={onClick}><i className="fa-solid fa-plus"></i> {label}</button>;
}

export { PAGE_LABELS };
