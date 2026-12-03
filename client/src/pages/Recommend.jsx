import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import { useApp } from '../context/AppContext';
import { Field, Title, ProductCard, Grid, Loading, Empty, Badge, money } from '../components/ui';
import { OCCASIONS, RECIPIENTS } from '../services/constants';

export default function Recommend() {
  const [res, setRes] = useState(null); const [busy, setBusy] = useState(false); const { add } = useApp();
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setRes(null);
    try { setRes((await api.post('/ai/recommendations', Object.fromEntries(new FormData(e.target)))).data); }
    catch (err) { toast.error(errorText(err)); } finally { setBusy(false); }
  };
  const select = (name, list) => <select className="input" name={name}>{list.map((o) => <option key={o}>{o}</option>)}</select>;
  return (<div className="page"><Title sub="Tell us who you are gifting. Every suggestion comes from our live catalogue.">AI gift recommendations</Title>
    <form onSubmit={submit} className="card grid gap-4 md:grid-cols-2">
      <Field label="Budget per gift (₹)"><input className="input" name="budget" type="number" min="1" defaultValue="1500" required /></Field>
      <Field label="Number of recipients"><input className="input" name="recipients" type="number" min="1" step="1" defaultValue="50" required /></Field>
      <Field label="Occasion">{select('occasion', OCCASIONS)}</Field>
      <Field label="Recipient type">{select('recipientType', RECIPIENTS)}</Field>
      <Field label="Product preferences"><input className="input" name="preferences" placeholder="e.g. desk, wellness, bottle" /></Field>
      <Field label="Sustainability preference">{select('sustainability', ['Prefer eco-friendly', 'Strictly eco-friendly', 'No preference'])}</Field>
      <div className="md:col-span-2"><Field label="Custom message or requirements"><textarea className="input" name="requirements" rows="3" maxLength="500" /></Field></div>
      <button className="btn-primary md:col-span-2" disabled={busy}><Sparkles size={16} />{busy ? 'Finding gifts…' : 'Get recommendations'}</button>
    </form>
    {busy && <Loading />}
    {res && (res.recommendations.length ? <div className="mt-10 animate-rise space-y-8">
      <div className="card flex flex-wrap justify-between gap-3 bg-cream"><Badge>{res.source === 'gemini' ? 'Powered by Gemini' : 'Rule-based engine'}</Badge><span>Per gift: <b>{money(res.perGift)}</b></span><span>Total estimated budget: <b>{money(res.totalEstimatedBudget)}</b> (before packaging and GST)</span></div>
      <Grid>{res.recommendations.map((r) => <ProductCard key={r.product._id} p={r.product} note={r.reason} />)}</Grid>
      {res.combinations.length > 0 && <div><h2 className="mb-4 text-2xl text-forest">Suggested combinations</h2><Grid>{res.combinations.map((c, i) => <div key={i} className="card space-y-2"><h3 className="text-lg">{c.title}</h3><ul className="text-sm">{c.products.map((p) => <li key={p._id}>• {p.name} — {money(p.price)}</li>)}</ul><p className="font-bold">{money(c.perGift)} per gift · {money(c.totalBudget)} total</p><button className="btn-primary" onClick={() => c.products.forEach(add)}>Add combo to Hamper</button></div>)}</Grid></div>}
      <Link className="btn-gold" to="/hamper">Continue to hamper →</Link>
    </div> : <div className="mt-8"><Empty text="Nothing fits that budget and quantity. Try a higher budget or fewer recipients." /></div>)}
  </div>);
}
