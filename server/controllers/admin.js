import { User, Product, Quotation, Order } from '../models/index.js';
import { HttpError, wrap } from '../utils/http.js';

export const dashboard = wrap(async (_req, res) => {
  const [customers, products, quotations, orders] = await Promise.all([
    User.countDocuments({ role: 'customer' }), Product.countDocuments({ active: true }), Quotation.countDocuments(), Order.find().populate('quotationId')]);
  const monthly = {}, status = {}, popular = {};
  let revenue = 0;
  for (const o of [...orders].sort((a, b) => a.createdAt - b.createdAt)) {
    status[o.status] = (status[o.status] || 0) + 1;
    const key = o.createdAt.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    monthly[key] ||= { month: key, orders: 0, revenue: 0 };
    monthly[key].orders++;
    if (o.status === 'Cancelled') continue;
    revenue += o.totalAmount; monthly[key].revenue += o.totalAmount;
    for (const i of o.quotationId?.items || []) popular[i.name] = (popular[i.name] || 0) + i.quantity;
  }
  res.json({ totals: { customers, products, quotations, orders: orders.length, revenue },
    monthly: Object.values(monthly).slice(-12),
    status: Object.entries(status).map(([name, value]) => ({ name, value })),
    popular: Object.entries(popular).map(([name, units]) => ({ name, units })).sort((a, b) => b.units - a.units).slice(0, 6) });
});
export const customers = wrap(async (_req, res) => res.json(await User.find({ role: 'customer' }).sort('-createdAt')));
export const customer = wrap(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'Customer not found');
  const [orders, quotations] = await Promise.all([Order.find({ userId: user._id }), Quotation.find({ userId: user._id })]);
  res.json({ user, orders, quotations });
});
