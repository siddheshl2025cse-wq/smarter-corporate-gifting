import { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import useFetch from '../hooks/useFetch';
import { State, Title, Field, Empty, Badge, money } from '../components/ui';
import { OrderCard } from './Orders';
import { CATEGORIES, ORDER_STATUSES, QUOTE_STATUSES } from '../services/constants';

const COLORS = ['#14432f', '#c8a24a', '#5f8f6f', '#8a6d3b', '#2f6f8f', '#9bbf9b', '#b4533c'];
const act = (promise, ok, done) => promise.then(() => { toast.success(ok); done?.(); }).catch((e) => toast.error(errorText(e)));
const Chart = ({ title, data, children }) => <div className="card"><h2 className="mb-3 text-lg">{title}</h2>{data.length ? <ResponsiveContainer width="100%" height={240}>{children}</ResponsiveContainer> : <p className="py-16 text-center text-sm text-ink/50">No data yet</p>}</div>;

export function Overview() {
  const q = useFetch('/admin/dashboard'); const pricing = useFetch('/pricing');
  return <div className="page"><Title>Dashboard</Title><State q={q}>{(d) => <div className="space-y-5">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">{[['Customers', d.totals.customers], ['Products', d.totals.products], ['Quotations', d.totals.quotations], ['Orders', d.totals.orders], ['Revenue', money(d.totals.revenue)]].map(([k, v]) => <div key={k} className="card"><p className="text-xs font-bold uppercase text-gold">{k}</p><p className="mt-1 font-display text-2xl text-forest">{v}</p></div>)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <Chart title="Monthly orders" data={d.monthly}><BarChart data={d.monthly}><CartesianGrid vertical={false} /><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="orders" fill="#14432f" radius={[6, 6, 0, 0]} /></BarChart></Chart>
      <Chart title="Revenue (excludes cancelled)" data={d.monthly}><LineChart data={d.monthly}><CartesianGrid vertical={false} /><XAxis dataKey="month" /><YAxis width={80} /><Tooltip formatter={(v) => money(v)} /><Line dataKey="revenue" stroke="#c8a24a" strokeWidth={3} /></LineChart></Chart>
      <Chart title="Popular products (units)" data={d.popular}><BarChart data={d.popular} layout="vertical"><XAxis type="number" /><YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="units" fill="#5f8f6f" /></BarChart></Chart>
      <Chart title="Order status" data={d.status}><PieChart><Pie data={d.status} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{d.status.map((s, i) => <Cell key={s.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></Chart>
    </div></div>}</State>
    <State q={pricing}>{(p) => <form className="card mt-5 flex max-w-sm items-end gap-3" onSubmit={(e) => { e.preventDefault(); act(api.put('/admin/settings', { gstRate: e.target.gst.value }), 'GST rate updated', pricing.reload); }}><Field label="GST rate (%)"><input className="input" name="gst" type="number" min="0" max="50" step="0.01" defaultValue={p.gstRate} required /></Field><button className="btn-primary">Save</button></form>}</State></div>;
}
export function ManageProducts() {
  const q = useFetch('/products'); const [edit, setEdit] = useState(null);
  const blank = { name: '', description: '', category: CATEGORIES[0], price: '', stock: 0, sustainabilityScore: 50, sustainabilityInfo: '', tags: [], image: '', ecoFriendly: true };
  const bind = (k, type = 'text') => ({ className: 'input', type, value: edit[k], onChange: (e) => setEdit({ ...edit, [k]: e.target.value }) });
  const upload = (file) => { if (!file) return; if (!file.type.startsWith('image/') || file.size > 1.5e6) return toast.error('Choose an image under 1.5 MB'); const r = new FileReader(); r.onload = () => setEdit((x) => ({ ...x, image: r.result })); r.readAsDataURL(file); };
  const save = (e) => { e.preventDefault(); const body = { ...edit, tags: String(edit.tags).split(',').map((t) => t.trim()).filter(Boolean) }; act(edit._id ? api.put('/products/' + edit._id, body) : api.post('/products', body), 'Product saved', () => { setEdit(null); q.reload(); }); };
  return <div className="page"><Title>Products</Title><button className="btn-primary mb-4" onClick={() => setEdit(blank)}>Add product</button>
    {edit && <form onSubmit={save} className="card mb-6 grid gap-4 md:grid-cols-2">
      <Field label="Name"><input {...bind('name')} required /></Field><Field label="Category"><select {...bind('category')} type={undefined}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Price (₹)"><input {...bind('price', 'number')} min="1" required /></Field><Field label="Stock"><input {...bind('stock', 'number')} min="0" required /></Field>
      <Field label="Sustainability score (0-100)"><input {...bind('sustainabilityScore', 'number')} min="0" max="100" /></Field><Field label="Sustainability information"><input {...bind('sustainabilityInfo')} /></Field>
      <Field label="Description"><textarea {...bind('description')} type={undefined} required /></Field><Field label="Tags (comma separated)"><input {...bind('tags')} /></Field>
      <Field label="Upload image"><input type="file" accept="image/*" onChange={(e) => upload(e.target.files[0])} />{edit.image && <img src={edit.image} alt="Preview" className="mt-2 h-20 rounded-lg" />}</Field>
      <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={edit.ecoFriendly} onChange={(e) => setEdit({ ...edit, ecoFriendly: e.target.checked })} />Eco-friendly</label>
      <div className="flex gap-3 md:col-span-2"><button className="btn-primary">Save product</button><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>Cancel</button></div></form>}
    <State q={q}>{(d) => <div className="space-y-2">{d.map((p) => <div key={p._id} className="card flex flex-wrap items-center gap-3 !p-3"><img src={p.image} alt="" className="h-12 w-14 rounded-lg object-cover" /><span className="flex-1 text-sm"><b>{p.name}</b><br />{money(p.price)} · {p.stock} in stock</span><button className="btn-ghost" onClick={() => { setEdit({ ...blank, ...p }); scrollTo(0, 0); }}>Edit</button><button className="btn text-red-700" onClick={() => confirm(`Delete ${p.name}?`) && act(api.delete('/products/' + p._id), 'Product deleted', q.reload)}>Delete</button></div>)}</div>}</State></div>;
}
export function Customers() {
  const q = useFetch('/admin/customers'); const [detail, setDetail] = useState(null);
  return <div className="page"><Title>Customers</Title>{detail && <div className="card mb-5 bg-cream text-sm"><h2 className="text-xl">{detail.user.name}</h2><p>{detail.user.email} · {detail.user.companyName}</p><p>Joined {new Date(detail.user.createdAt).toLocaleDateString('en-IN')}</p><p>{detail.quotations.length} quotations · {detail.orders.length} orders</p><ul>{detail.orders.map((o) => <li key={o._id}>{o.orderNumber} — {o.status} — {money(o.totalAmount)}</li>)}</ul><button className="btn-ghost mt-3" onClick={() => setDetail(null)}>Close</button></div>}
    <State q={q}>{(d) => d.length ? <div className="space-y-2">{d.map((u) => <div key={u._id} className="card flex flex-wrap items-center justify-between gap-3"><b>{u.name}</b><span className="text-sm">{u.companyName} · {u.email}</span><button className="btn-ghost" onClick={() => api.get('/admin/customers/' + u._id).then((r) => { setDetail(r.data); scrollTo(0, 0); }).catch((e) => toast.error(errorText(e)))}>View details</button></div>)}</div> : <Empty text="No customers yet." />}</State></div>;
}
export function ManageQuotations() {
  const q = useFetch('/quotations');
  const set = (id, status) => act(api.put(`/admin/quotations/${id}/status`, { status }), 'Quotation updated', q.reload);
  return <div className="page"><Title>Quotations</Title><State q={q}>{(d) => d.length ? <div className="space-y-3">{d.map((x) => <div key={x._id} className="card flex flex-wrap items-center gap-3"><span className="flex-1 text-sm"><b>{x.quotationNumber}</b><br />{x.companyName} · {x.quantity} hampers · {money(x.finalAmount)}</span><Badge>{x.status}</Badge><button className="btn-primary" onClick={() => set(x._id, 'Approved')}>Approve</button><button className="btn-ghost" onClick={() => set(x._id, 'Rejected')}>Reject</button><select className="input !w-auto" aria-label="Status" value={x.status} onChange={(e) => set(x._id, e.target.value)}>{QUOTE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>)}</div> : <Empty text="No quotations yet." />}</State></div>;
}
export function ManageOrders() {
  const q = useFetch('/admin/orders');
  return <div className="page"><Title>Orders</Title><State q={q}>{(d) => d.length ? <div className="space-y-3">{d.map((o) => <OrderCard key={o._id} o={o}><Field label="Update status"><select className="input max-w-xs" value={o.status} onChange={(e) => act(api.put(`/admin/orders/${o._id}/status`, { status: e.target.value }), 'Status updated', q.reload)}>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field></OrderCard>)}</div> : <Empty text="No orders yet." />}</State></div>;
}
