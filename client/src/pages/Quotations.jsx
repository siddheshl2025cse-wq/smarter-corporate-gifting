import { Link, useParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import useFetch from '../hooks/useFetch';
import { downloadQuotation } from '../services/pdf';
import { State, Title, Empty, Badge, money } from '../components/ui';

export function QuotationList() {
  const q = useFetch('/quotations');
  return <div className="page"><Title>Your quotations</Title><State q={q}>{(d) => d.length ? <div className="space-y-3">{d.map((x) => <Link key={x._id} to={x._id} className="card flex flex-wrap justify-between gap-3"><b>{x.quotationNumber}</b><span>{x.companyName}</span><Badge>{x.status}</Badge><b>{money(x.finalAmount)}</b></Link>)}</div> : <Empty text="No quotations yet." to="/hamper" cta="Build a hamper" />}</State></div>;
}
export function QuotationDetail() {
  const q = useFetch('/quotations/' + useParams().id);
  const request = (id) => api.put(`/quotations/${id}/request`).then(() => { toast.success('Confirmation requested'); q.reload(); }).catch((e) => toast.error(errorText(e)));
  return <div className="page !max-w-3xl"><State q={q}>{(x) => <div className="card space-y-5 !p-7">
    <div className="flex flex-wrap justify-between gap-3"><div><h1 className="text-2xl text-forest">Quotation {x.quotationNumber}</h1><p className="text-sm">{new Date(x.createdAt).toLocaleDateString('en-IN')}</p></div><Badge>{x.status}</Badge></div>
    <p className="text-sm"><b>{x.customerName}</b> · {x.companyName}<br />{x.quantity} hampers · {x.packaging} · {x.boxStyle}</p>
    <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="py-2">Product</th><th>Qty</th><th>Unit price</th><th className="text-right">Total</th></tr></thead><tbody>{x.items.map((i) => <tr key={i.productId} className="border-b border-black/5"><td className="py-2">{i.name}</td><td>{i.quantity}</td><td>{money(i.unitPrice)}</td><td className="text-right">{money(i.total)}</td></tr>)}</tbody></table></div>
    <div className="ml-auto max-w-xs space-y-1 text-sm">{[['Product subtotal', x.subtotal], ['Packaging', x.packagingCharges], ['Customization', x.customizationCharges], [`GST (${x.gstRate}%)`, x.tax]].map(([k, v]) => <p key={k} className="flex justify-between"><span>{k}</span><span>{money(v)}</span></p>)}<p className="flex justify-between border-t pt-2 text-xl font-bold"><span>Total</span><span>{money(x.finalAmount)}</span></p></div>
    <div className="flex flex-wrap gap-3"><button className="btn-gold" onClick={() => downloadQuotation(x)}><Download size={16} />Download PDF</button>
      {x.status === 'Generated' && <button className="btn-ghost" onClick={() => request(x._id)}>Request confirmation</button>}
      {!['Rejected', 'Ordered'].includes(x.status) && <Link className="btn-primary" to={`/checkout/${x._id}`}>Place bulk order</Link>}
      {x.status === 'Ordered' && <Link className="btn-primary" to="/orders">Track order</Link>}</div>
  </div>}</State></div>;
}
