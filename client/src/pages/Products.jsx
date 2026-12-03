import { useParams, useSearchParams, Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { useApp } from '../context/AppContext';
import { State, ProductCard, Grid, Empty, Title, Badge, money } from '../components/ui';
import { CATEGORIES } from '../services/constants';

export function Catalogue() {
  const [params, setParams] = useSearchParams();
  const q = useFetch('/products?' + params.toString());
  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };
  const val = (k) => params.get(k) || '';
  return (<div className="page"><Title sub="Thoughtful gifts your recipients will actually use.">Gift catalogue</Title>
    <div className="card mb-6 grid gap-3 md:grid-cols-5">
      <input className="input" placeholder="Search products" aria-label="Search" value={val('search')} onChange={(e) => set('search', e.target.value)} />
      <select className="input" aria-label="Category" value={val('category')} onChange={(e) => set('category', e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <input className="input" type="number" min="0" placeholder="Min ₹" value={val('min')} onChange={(e) => set('min', e.target.value)} />
      <input className="input" type="number" min="0" placeholder="Max ₹" value={val('max')} onChange={(e) => set('max', e.target.value)} />
      <select className="input" aria-label="Sort" value={val('sort')} onChange={(e) => set('sort', e.target.value)}><option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="eco">Most sustainable</option></select>
    </div>
    <State q={q}>{(d) => d.length ? <Grid>{d.map((p) => <ProductCard key={p._id} p={p} />)}</Grid> : <Empty text="No products match these filters." to="/products" cta="Clear filters" />}</State>
  </div>);
}
export function ProductDetail() {
  const q = useFetch('/products/' + useParams().id); const { add } = useApp();
  return <div className="page"><Link to="/products" className="text-sm font-bold text-forest">← Back to catalogue</Link>
    <State q={q}>{(p) => <div className="mt-5 grid gap-8 md:grid-cols-2">
      <img className="w-full rounded-3xl" src={p.image} alt={p.name} />
      <div className="space-y-4"><Badge>{p.category}</Badge>{p.ecoFriendly && <> <Badge>🌿 Eco-friendly</Badge></>}<h1 className="text-4xl text-forest">{p.name}</h1><p className="text-3xl font-bold">{money(p.price)}</p><p>{p.description}</p>
        <div className="card"><b>Sustainability score: {p.sustainabilityScore}/100</b><div className="my-2 h-2 rounded bg-forest-light"><div className="h-2 rounded bg-forest" style={{ width: p.sustainabilityScore + '%' }} /></div><p className="text-sm">{p.sustainabilityInfo}</p></div>
        <p className="text-sm">{p.stock ? `Available: ${p.stock} units` : 'Out of stock'}</p>
        <div className="flex gap-3"><button className="btn-primary" disabled={!p.stock} onClick={() => add(p)}>Add to Hamper</button><Link className="btn-ghost" to="/hamper">View hamper</Link></div></div>
    </div>}</State></div>;
}
