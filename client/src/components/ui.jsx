import { Link } from 'react-router-dom';
import { Leaf, Plus, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const Loading = () => <div className="flex justify-center py-20"><Loader2 className="animate-spin text-forest" aria-label="Loading" /></div>;
export const Empty = ({ text, to, cta }) => <div className="card py-14 text-center"><p className="mb-4 text-ink/60">{text}</p>{to && <Link className="btn-primary" to={to}>{cta}</Link>}</div>;
export const State = ({ q, children }) => q.loading && !q.data ? <Loading /> : q.error ? <div className="card text-center"><p className="mb-3 text-red-700">{q.error}</p><button className="btn-ghost" onClick={q.reload}>Try again</button></div> : children(q.data);
export const Badge = ({ children }) => <span className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-bold text-forest">{children}</span>;
export const Field = ({ label, children }) => <label className="block text-sm font-bold">{label}<div className="mt-1.5 font-normal">{children}</div></label>;
export const Title = ({ children, sub }) => <div className="mb-8"><h1 className="text-3xl text-forest md:text-4xl">{children}</h1>{sub && <p className="mt-2 text-ink/60">{sub}</p>}</div>;

export function ProductCard({ p, note }) {
  const { add } = useApp();
  return (
    <article className="card flex flex-col overflow-hidden !p-0 transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${p._id}`} className="relative block">
        <img src={p.image} alt={p.name} className="aspect-[4/3] w-full object-cover" />
        {p.ecoFriendly && <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-bold text-white"><Leaf size={12} />Eco</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gold">{p.category}</p>
        <Link to={`/products/${p._id}`}><h3 className="text-lg leading-snug">{p.name}</h3></Link>
        <p className="line-clamp-2 text-sm text-ink/60">{p.description}</p>
        <p className="text-xs text-forest">Sustainability {p.sustainabilityScore}/100 · {p.sustainabilityInfo}</p>
        {note && <p className="rounded-xl bg-cream/70 p-3 text-xs">{note}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div><b>{money(p.price)}</b><p className={`text-xs ${p.stock ? 'text-ink/50' : 'text-red-700'}`}>{p.stock ? `${p.stock} in stock` : 'Out of stock'}</p></div>
          <button className="btn-primary !px-3.5 !py-2" disabled={!p.stock} onClick={() => add(p)}><Plus size={15} />Add to Hamper</button>
        </div>
      </div>
    </article>
  );
}
export const Grid = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
