import { Order, Quotation, ORDER_STATUSES } from '../models/index.js';
import { HttpError, wrap, pick, docNumber } from '../utils/http.js';

export const create = wrap(async (req, res) => {
  const data = pick(req.body, ['quotationId', 'companyName', 'contactPhone', 'deliveryAddress', 'deliveryDate', 'specialInstructions']);
  if (!(new Date(data.deliveryDate) > new Date())) throw new HttpError(400, 'Delivery date must be in the future');
  const q = await Quotation.findOne({ _id: data.quotationId, userId: req.user._id });
  if (!q) throw new HttpError(404, 'Quotation not found');
  if (['Rejected', 'Ordered'].includes(q.status)) throw new HttpError(400, `Quotation is already ${q.status.toLowerCase()}`);
  const order = await Order.create({ ...data, userId: req.user._id, totalAmount: q.finalAmount, orderNumber: docNumber('ORD'), history: [{ status: 'Pending' }] });
  q.status = 'Ordered'; await q.save();
  res.status(201).json(order);
});
export const list = wrap(async (req, res) => res.json(await Order.find({ userId: req.user._id }).populate('quotationId').sort('-createdAt')));
export const get = wrap(async (req, res) => {
  const filter = { _id: req.params.id, ...(req.user.role !== 'admin' && { userId: req.user._id }) };
  const o = await Order.findOne(filter).populate('quotationId');
  if (!o) throw new HttpError(404, 'Order not found');
  res.json(o);
});
export const listAll = wrap(async (_req, res) => res.json(await Order.find().populate('quotationId').populate('userId', 'name email').sort('-createdAt')));
export const setStatus = wrap(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  const o = await Order.findByIdAndUpdate(req.params.id, { status, $push: { history: { status } } }, { new: true });
  if (!o) throw new HttpError(404, 'Order not found');
  res.json(o);
});
