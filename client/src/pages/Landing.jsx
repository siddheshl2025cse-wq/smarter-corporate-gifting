import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Leaf, FileText, Truck, ShieldCheck } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { State, ProductCard, Grid } from '../components/ui';
import { CATEGORIES } from '../services/constants';

export default function Landing() {
  const q = useFetch('/products?sort=eco');
  return (<>
    <section className="bg-gradient-to-br from-forest-dark via-forest to-forest-dark text-cream">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-24 md:grid-cols-[1.4fr_1fr] animate-rise">
        <div>
          <h1 className="text-4xl leading-tight md:text-6xl">Smarter Corporate Gifting. <span className="text-gold">Sustainable by Design.</span></h1>
          <p className="mt-5 max-w-xl text-lg opacity-80">Get gift ideas matched to your budget, build custom hampers, receive instant GST quotations and place bulk orders in one place.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="btn-gold" to="/products">Explore Gifts<ArrowRight size={16} /></Link><Link className="btn border border-cream/40" to="/recommend"><Sparkles size={16} />Get AI Recommendations</Link></div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-6xl" aria-hidden="true">{['🎋', '🍵', '📓', '🪴'].map((e, i) => <div key={e} className={`rounded-3xl bg-white/10 py-10 text-center backdrop-blur ${i % 2 ? 'translate-y-6' : ''}`}>{e}</div>)}</div>
      </div>
    </section>
    <section className="page"><h2 className="mb-6 text-3xl text-forest">Featured categories</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{CATEGORIES.map((c) => <Link key={c} to={`/products?category=${encodeURIComponent(c)}`} className="card bg-cream font-display text-lg text-forest transition hover:-translate-y-1">{c}</Link>)}</div></section>
    <section className="page"><h2 className="mb-6 text-3xl text-forest">Popular eco-friendly products</h2>
      <State q={q}>{(d) => <Grid>{d.filter((p) => p.ecoFriendly).slice(0, 6).map((p) => <ProductCard key={p._id} p={p} />)}</Grid>}</State></section>
    <section className="page"><h2 className="mb-6 text-3xl text-forest">How it works</h2>
      <ol className="grid gap-4 md:grid-cols-4">{['Share your budget and occasion', 'Pick recommended gifts', 'Customise your hamper', 'Download a quote and order'].map((t, i) => <li key={t} className="card"><span className="font-display text-4xl text-gold">{i + 1}</span><p className="mt-2 font-bold">{t}</p></li>)}</ol></section>
    <section className="page"><h2 className="mb-6 text-3xl text-forest">Why choose us</h2>
      <div className="grid gap-4 md:grid-cols-4">{[[Leaf, 'Sustainability scores', 'Compare the impact of each gift.'], [ShieldCheck, 'Real catalogue only', 'Recommendations use listed products and prices.'], [FileText, 'Instant quotations', 'GST breakdown and PDF download.'], [Truck, 'Order tracking', 'Follow every bulk order.']].map(([I, t, d]) => <div key={t} className="card"><I className="text-forest" /><h3 className="mt-3 text-lg">{t}</h3><p className="text-sm text-ink/60">{d}</p></div>)}</div></section>
  </>);
}
