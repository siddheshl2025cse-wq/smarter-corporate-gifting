import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import useFetch from '../hooks/useFetch';
import { useApp } from '../context/AppContext';
import { State, Title, Field, Empty, money } from '../components/ui';

export default function Hamper() { const q = useFetch('/pricing'); return <div className="page"><Title sub="Set the contents of one hamper, then choose how many you need.">Hamper builder</Title><State q={q}>{(o) => <Builder o={o} />}</State></div>; }

function Builder({ o }) {
  const { user, items, setItems, add, setQty } = useApp(); const nav = useNavigate();
  const products = useFetch('/products'); const saved = user;
  const [f, setF] = useState({ name: 'My Hamper', packaging: Object.keys(o.packaging)[0], boxStyle: o.boxStyles[0], customMessage: '' });
  const [id, setId] = useState(null); const [bulk, setBulk] = useState(50); const [company, setCompany] = useState(user?.companyName || ''); const [busy, setBusy] = useState(false); const [version, setVersion] = useState(0);
  const bind = (k) => ({ className: 'input', value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const sub = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const pack = items.length ? o.packaging[f.packaging] : 0; const custom = items.length && f.customMessage.trim() ? o.messageFee : 0;
  const tax = (sub + pack + custom) * o.gstRate / 100; const total = sub + pack + custom + tax;
  const save = async () => {
    if (!user) { nav('/login', { state: { from: '/hamper' } }); return null; }
    const body = { ...f, products: items.map((i) => ({ productId: i.product._id, quantity: i.quantity })) };
    const { data } = id ? await api.put('/hampers/' + id, body) : await api.post('/hampers', body);
    setId(data._id); setVersion((v) => v + 1); return data;
  };
  const run = async (fn) => { setBusy(true); try { await fn(); } catch (e) { toast.error(errorText(e)); } finally { setBusy(false); } };
  return (<div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
    <div className="space-y-6">
      <section className="card"><h2 className="mb-3 text-xl">Selected products</h2>
        {!items.length ? <p className="text-sm text-ink/60">Your hamper is empty. Add products below.</p> : items.map(({ product: p, quantity }) => <div key={p._id} className="flex flex-wrap items-center gap-3 border-t border-black/5 py-3">
          <img src={p.image} alt="" className="h-14 w-16 rounded-lg object-cover" /><div className="min-w-[8rem] flex-1"><b className="text-sm">{p.name}</b><p className="text-xs">{money(p.price)} each</p></div>
          <button className="btn-ghost !p-2" aria-label="Decrease" onClick={() => setQty(p._id, quantity - 1)}><Minus size={14} /></button><span className="w-6 text-center">{quantity}</span><button className="btn-ghost !p-2" aria-label="Increase" onClick={() => setQty(p._id, quantity + 1)}><Plus size={14} /></button>
          <b className="w-20 text-right text-sm">{money(p.price * quantity)}</b><button aria-label="Remove" onClick={() => setQty(p._id, 0)}><Trash2 size={16} className="text-red-700" /></button></div>)}</section>
      <section className="card grid gap-4 md:grid-cols-2">
        <Field label="Hamper name"><input {...bind('name')} /></Field>
        <Field label="Packaging"><select {...bind('packaging')}>{Object.entries(o.packaging).map(([k, v]) => <option key={k} value={k}>{k} (+{money(v)})</option>)}</select></Field>
        <Field label="Gift box style"><select {...bind('boxStyle')}>{o.boxStyles.map((b) => <option key={b}>{b}</option>)}</select></Field>
        <Field label={`Personalised message (+${money(o.messageFee)})`}><input maxLength={300} {...bind('customMessage')} /></Field></section>
      <section className="card"><h2 className="mb-3 text-xl">Add products</h2><State q={products}>{(d) => <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">{d.map((p) => <button key={p._id} disabled={!p.stock} onClick={() => add(p)} className="flex items-center gap-3 rounded-xl border border-black/5 p-2 text-left hover:bg-forest-light"><img src={p.image} alt="" className="h-12 w-14 rounded-lg" /><span className="flex-1 text-sm">{p.name}<br /><b>{money(p.price)}</b></span><Plus size={16} /></button>)}</div>}</State></section>
      {saved && <Saved key={version} onLoad={(h) => { setId(h._id); setF({ name: h.name, packaging: h.packaging, boxStyle: h.boxStyle, customMessage: h.customMessage }); setItems(h.products.filter((x) => x.productId).map((x) => ({ product: x.productId, quantity: x.quantity }))); }} onDelete={(x) => x === id && setId(null)} />}
    </div>
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <div className="card bg-cream"><h2 className="text-xl">Preview: {f.name}</h2><p className="text-sm">{f.boxStyle} style · {f.packaging}</p>
        <div className="my-4 flex min-h-[7rem] flex-wrap justify-center gap-2 rounded-2xl border-4 border-gold/60 bg-white p-3">{items.map((i) => <img key={i.product._id} src={i.product.image} alt={i.product.name} title={i.product.name} className="h-20 rounded-lg" />)}</div>
        {f.customMessage && <p className="font-display italic">“{f.customMessage}”</p>}</div>
      <div className="card space-y-2 text-sm">{[['Subtotal', sub], ['Packaging', pack], ['Customization', custom], [`GST (${o.gstRate}%)`, tax]].map(([k, v]) => <p key={k} className="flex justify-between"><span>{k}</span><span>{money(v)}</span></p>)}
        <p className="flex justify-between border-t pt-2 text-lg font-bold"><span>Per hamper</span><span>{money(total)}</span></p>
        <button className="btn-ghost w-full" disabled={busy || !items.length} onClick={() => run(async () => { if (await save()) toast.success('Hamper saved'); })}>Save hamper</button>
        <Field label="Bulk quantity (hampers)"><input className="input" type="number" min="1" value={bulk} onChange={(e) => setBulk(e.target.value)} /></Field>
        <Field label="Company name"><input className="input" value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
        <p className="flex justify-between font-bold"><span>Estimated total</span><span>{money(total * bulk)}</span></p>
        <button className="btn-primary w-full" disabled={busy || !items.length || bulk < 1} onClick={() => run(async () => { const h = await save(); if (!h) return; const { data } = await api.post('/quotations', { hamperId: h._id, quantity: Number(bulk), companyName: company }); toast.success('Quotation generated'); nav('/quotations/' + data._id); })}>Generate quotation</button>
      </div></aside>
  </div>);
}
function Saved({ onLoad, onDelete }) {
  const q = useFetch('/hampers');
  return <section className="card"><h2 className="mb-3 text-xl">Saved hampers</h2><State q={q}>{(d) => d.length ? d.map((h) => <div key={h._id} className="flex items-center gap-3 border-t py-2 text-sm"><span className="flex-1">{h.name} · {money(h.totalPrice)}</span><button className="btn-ghost !py-1" onClick={() => onLoad(h)}>Load</button><button aria-label="Delete hamper" onClick={() => api.delete('/hampers/' + h._id).then(() => { onDelete(h._id); q.reload(); }).catch((e) => toast.error(errorText(e)))}><Trash2 size={16} /></button></div>) : <Empty text="No saved hampers yet." />}</State></section>;
}
