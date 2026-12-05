import { useState } from "react";
import { api } from "../../api.js";
import { Loading, PageHead, Pager, SearchBox, useAction, useAdminPaged, money } from "./common.jsx";

const BOOKING_STATUS = ["Confirmed", "20% Locked (Balance Due)", "Visa in Progress", "Completed", "Cancelled"];
const REQUEST_STATUS = ["Under Review", "Quote Ready", "Confirmed", "Rejected"];

function Bookings() {
  const [q, setQ] = useState("");
  const [view, setView] = useState("bookings");
  const bk = useAdminPaged("/admin/bookings", view === "bookings" ? q : "");
  const pay = useAdminPaged("/admin/payments", view === "payments" ? q : "");
  const run = useAction();
  const { items: list, error, reload } = bk;
  if (!list) return <Loading error={error} />;

  const update = async (b, body) => { if (await run(() => api.put(`/admin/bookings/${b.bookingId}`, body), "Booking updated")) reload(); };
  const remove = async (b) => {
    if (!window.confirm(`Delete booking ${b.bookingId} and its payment records?`)) return;
    if (await run(() => api.del(`/admin/bookings/${b.bookingId}`), "Booking deleted")) { reload(); pay.reload(); }
  };

  return (
    <>
      <PageHead title="Bookings & Payments" subtitle="Update booking status, move trips to history, or remove bookings." />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
        <div className="filter-pills">
          <button className={`filter-pill ${view === "bookings" ? "active" : ""}`} onClick={() => setView("bookings")}>Bookings ({bk.total})</button>
          <button className={`filter-pill ${view === "payments" ? "active" : ""}`} onClick={() => setView("payments")}>Payments ({pay.total})</button>
        </div>
        <SearchBox value={q} onChange={setQ} placeholder={view === "bookings" ? "Search ref, package, customer…" : "Search transaction, booking, customer…"} />
      </div>

      {view === "bookings" ? (
        <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead><tr><th>Booking</th><th>Customer</th><th>Travel</th><th>Paid</th><th>Status</th><th>List</th><th style={{ textAlign: "right" }}></th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.bookingId}>
                  <td><strong>{b.bookingId}</strong><div style={{ fontSize: 12, color: "var(--text-muted)", maxWidth: 220 }}>{b.title}</div></td>
                  <td>{b.customer}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{b.email}</div></td>
                  <td>{b.travelDate}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{b.adults}A{b.children ? ` ${b.children}C` : ""} · {b.tier}</div></td>
                  <td><strong>{money(b.totalPaid)}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{b.paymentMethod}</div></td>
                  <td>
                    <select className="form-control" style={{ minWidth: 170 }} value={b.status} onChange={(e) => update(b, { status: e.target.value })}>
                      {[...new Set([...BOOKING_STATUS, b.status])].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <select className="form-control" value={b.type} onChange={(e) => update(b, { type: e.target.value })}>
                      <option value="upcoming">Upcoming</option><option value="history">History</option>
                    </select>
                  </td>
                  <td style={{ textAlign: "right" }}><button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(b)}>Delete</button></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={7}>No bookings found.</td></tr>}
            </tbody>
          </table>
          <Pager page={bk.page} size={bk.size} total={bk.total} onPage={bk.setPage} />
        </div>
      ) : !pay.items ? <Loading error={pay.error} /> : (
        <div className="panel-card data-table-wrap" style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead><tr><th>Transaction</th><th>Date</th><th>Booking</th><th>Customer</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {pay.items.map((p) => <tr key={p.txnId}><td><strong>{p.txnId}</strong></td><td>{p.date}</td><td>{p.bookingId}</td><td>{p.customer}</td><td>{p.method}</td><td><strong>{money(p.amount)}</strong></td><td><span className="badge badge-teal">{p.status}</span></td></tr>)}
              {!pay.items.length && <tr><td colSpan={7}>No payments found.</td></tr>}
            </tbody>
          </table>
          <Pager page={pay.page} size={pay.size} total={pay.total} onPage={pay.setPage} />
        </div>
      )}
    </>
  );
}

function Requests() {
  const [q, setQ] = useState("");
  const { items: list, total, error, reload, page, size, setPage } = useAdminPaged("/admin/custom-requests", q, 10);
  const run = useAction();
  const [edits, setEdits] = useState({});
  if (!list) return <Loading error={error} />;
  const val = (r, k) => (edits[r.requestId]?.[k] ?? r[k]);
  const edit = (r, k, v) => setEdits((e) => ({ ...e, [r.requestId]: { ...e[r.requestId], [k]: v } }));
  const save = async (r) => {
    const body = edits[r.requestId] || {};
    if (await run(() => api.put(`/admin/custom-requests/${r.requestId}`, body), "Request updated")) { setEdits((e) => { const n = { ...e }; delete n[r.requestId]; return n; }); reload(); }
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete request ${r.requestId}?`)) return;
    if (await run(() => api.del(`/admin/custom-requests/${r.requestId}`), "Request deleted")) reload();
  };

  return (
    <>
      <PageHead title={`Custom Requests (${total})`} subtitle="Review requests, assign an advisor, set the final quote and update status." />
      <div style={{ marginBottom: 14 }}><SearchBox value={q} onChange={setQ} placeholder="Search ref, destination, customer…" /></div>
      <div style={{ display: "grid", gap: 16 }}>
        {list.map((r) => (
          <article key={r.requestId} className="panel-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
              <div>
                <strong style={{ fontSize: 13, color: "var(--text-muted)" }}>{r.requestId} · submitted {r.submittedOn}</strong>
                <h3 style={{ fontSize: 18 }}>{r.destination} — {r.nights} Nights</h3>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.contactName || r.customer} ({r.contactEmail || r.email}){r.contactPhone ? ` · ${r.contactPhone}` : ""}</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.adults} adults{r.children ? `, ${r.children} children` : ""} · starts {r.startDate}{r.departCity ? ` · from ${r.departCity}` : ""}{r.occasion ? ` · ${r.occasion}` : ""}</div>
              </div>
            </div>
            <div style={{ fontSize: 13, padding: 12, background: "var(--bg-canvas)", borderRadius: 12, marginBottom: 12, display: "grid", gap: 4 }}>
              <div><strong>Stay:</strong> {r.hotelPref}</div><div><strong>Transport:</strong> {r.transportPref}</div>
              {r.activities.length > 0 && <div><strong>Activities:</strong> {r.activities.join(", ")}</div>}
              {r.notes && <div><strong>Notes:</strong> {r.notes}</div>}
            </div>
            <div className="grid-3" style={{ gap: 12, alignItems: "end" }}>
              <div className="form-group"><label className="form-label">Status</label>
                <select className="form-control" value={val(r, "status")} onChange={(e) => edit(r, "status", e.target.value)}>
                  {[...new Set([...REQUEST_STATUS, r.status])].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Advisor</label>
                <input className="form-control" value={val(r, "advisor") || ""} onChange={(e) => edit(r, "advisor", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Estimated cost (₹)</label>
                <input type="number" className="form-control" value={val(r, "estimatedCost") ?? ""} onChange={(e) => edit(r, "estimatedCost", e.target.value)} /></div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-coral)" }} onClick={() => remove(r)}>Delete</button>
              <button className="btn btn-primary btn-sm" disabled={!edits[r.requestId]} onClick={() => save(r)}>Save changes</button>
            </div>
          </article>
        ))}
        {!list.length && <div className="panel-card"><p>No custom requests found.</p></div>}
      </div>
      <Pager page={page} size={size} total={total} onPage={setPage} />
    </>
  );
}

export default function Orders({ mode }) {
  return mode === "requests" ? <Requests /> : <Bookings />;
}
