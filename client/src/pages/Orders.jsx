import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import useFetch from '../hooks/useFetch';
import { useApp } from '../context/AppContext';
import { State, Title, Field, Empty, Badge, money } from '../components/ui';

export function Checkout() {
  const q = useFetch('/quotations/' + useParams().id); const { user, setItems } = useApp(); const nav = useNavigate(); const [busy, setBusy] = useState(false);
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const submit = async (e, quotationId) => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/orders', { ...Object.fromEntries(new FormData(e.target)), quotationId }); setItems([]); toast.success('Order submitted'); nav('/orders'); }
    catch (err) { toast.error(errorText(err)); setBusy(false); }
  };
  return <div className="page !max-w-2xl"><Title>Bulk order</Title><State q={q}>{(x) => <form onSubmit={(e) => submit(e, x._id)} className="card grid gap-4">
    <p className="rounded-xl bg-cream p-3 text-sm">{x.quotationNumber} · {x.quantity} hampers · <b>{money(x.finalAmount)}</b></p>
    <Field label="Company name"><input className="input" name="companyName" defaultValue={x.companyName || user.companyName} required /></Field>
    <Field label="Contact phone"><input className="input" name="contactPhone" type="tel" pattern="[+0-9][0-9 \-]{7,15}" required /></Field>
    <Field label="Delivery address"><textarea className="input" name="deliveryAddress" rows="3" required /></Field>
    <Field label="Delivery date"><input className="input" type="date" name="deliveryDate" min={tomorrow} required /></Field>
    <Field label="Special instructions"><textarea className="input" name="specialInstructions" rows="2" /></Field>
    <button className="btn-primary" disabled={busy}>Submit order</button></form>}</State></div>;
}
export function OrderCard({ o, children }) {
  const steps = ['Pending', 'Quotation Generated', 'Confirmed', 'Processing', 'Shipped', 'Delivered']; const at = steps.indexOf(o.status);
  return <details className="card"><summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3"><b>{o.orderNumber}</b><span className="text-sm">{o.companyName}</span><Badge>{o.status}</Badge><b>{money(o.totalAmount)}</b></summary>
    <div className="mt-4 space-y-3 text-sm">
      {o.status !== 'Cancelled' && <div className="grid grid-cols-6 gap-1">{steps.map((s, i) => <div key={s}><div className={`h-1.5 rounded ${i <= at ? 'bg-forest' : 'bg-black/10'}`} /><span className="hidden text-xs md:block">{s}</span></div>)}</div>}
      {o.userId?.email && <p>Customer: {o.userId.name} ({o.userId.email})</p>}
      <p>Deliver by {new Date(o.deliveryDate).toLocaleDateString('en-IN')} to {o.deliveryAddress} · {o.contactPhone}</p>
      {o.specialInstructions && <p>Instructions: {o.specialInstructions}</p>}
      <ul>{o.quotationId?.items?.map((i) => <li key={i.productId}>• {i.name} × {i.quantity} — {money(i.total)}</li>)}</ul>{children}</div></details>;
}
export function OrderList() {
  const q = useFetch('/orders');
  return <div className="page"><Title sub="Open an order to see its progress.">Order history</Title><button className="btn-ghost mb-4" onClick={q.reload}>Refresh status</button><State q={q}>{(d) => d.length ? <div className="space-y-3">{d.map((o) => <OrderCard key={o._id} o={o} />)}</div> : <Empty text="No orders yet." to="/quotations" cta="View quotations" />}</State></div>;
}
