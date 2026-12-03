import { Hamper, Quotation } from '../models/index.js';
import { calculate } from '../utils/pricing.js';
import { HttpError, wrap, docNumber } from '../utils/http.js';
import { getGst } from './settings.js';

const scope = (req) => (req.user.role === 'admin' ? {} : { userId: req.user._id });

export const create = wrap(async (req, res) => {
  const { hamperId, quantity, companyName } = req.body;
  const bulk = Number(quantity);
  if (!Number.isInteger(bulk) || bulk < 1 || bulk > 100000) throw new HttpError(400, 'Enter a valid bulk quantity');
  const h = await Hamper.findOne({ _id: hamperId, userId: req.user._id }).populate('products.productId');
  if (!h) throw new HttpError(404, 'Hamper not found');
  const items = h.products.map(({ productId: p, quantity: q }) => {
    if (!p?.active) throw new HttpError(400, 'A product in this hamper is no longer available');
    if (p.stock < q * bulk) throw new HttpError(400, `Only ${p.stock} units of ${p.name} in stock`);
    return { productId: p._id, name: p.name, unitPrice: p.price, quantity: q * bulk, total: p.price * q * bulk };
  });
  const totals = calculate({ items: h.products.map((i) => ({ price: i.productId.price, quantity: i.quantity })), packaging: h.packaging, customMessage: h.customMessage, bulk, gstRate: await getGst() });
  res.status(201).json(await Quotation.create({
    ...totals, items, quantity: bulk, hamperId: h._id, userId: req.user._id, quotationNumber: docNumber('QT'),
    customerName: req.user.name, companyName: companyName || req.user.companyName, packaging: h.packaging, boxStyle: h.boxStyle, customMessage: h.customMessage,
  }));
});
export const list = wrap(async (req, res) => res.json(await Quotation.find(scope(req)).sort('-createdAt')));
export const get = wrap(async (req, res) => {
  const q = await Quotation.findOne({ _id: req.params.id, ...scope(req) });
  if (!q) throw new HttpError(404, 'Quotation not found');
  res.json(q);
});
export const requestConfirmation = wrap(async (req, res) => {
  const q = await Quotation.findOneAndUpdate({ _id: req.params.id, userId: req.user._id, status: 'Generated' }, { status: 'Confirmation Requested' }, { new: true });
  if (!q) throw new HttpError(400, 'Confirmation cannot be requested for this quotation');
  res.json(q);
});
export const setStatus = wrap(async (req, res) => {
  const q = await Quotation.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (!q) throw new HttpError(404, 'Quotation not found');
  res.json(q);
});
