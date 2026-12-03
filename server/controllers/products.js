import { Product } from '../models/index.js';
import { HttpError, wrap, pick } from '../utils/http.js';
const FIELDS = ['name', 'description', 'category', 'price', 'image', 'ecoFriendly', 'sustainabilityScore', 'sustainabilityInfo', 'tags', 'stock'];

export const list = wrap(async (req, res) => {
  const { search, category, min, max, sort } = req.query;
  const filter = { active: true };
  if (search) filter.name = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = String(category);
  if (min || max) filter.price = { ...(min && { $gte: Number(min) }), ...(max && { $lte: Number(max) }) };
  const order = { price_asc: { price: 1 }, price_desc: { price: -1 }, eco: { sustainabilityScore: -1 }, newest: { createdAt: -1 } }[sort] || { createdAt: -1 };
  res.json(await Product.find(filter).sort(order));
});
export const get = wrap(async (req, res) => {
  const p = await Product.findOne({ _id: req.params.id, active: true });
  if (!p) throw new HttpError(404, 'Product not found');
  res.json(p);
});
export const create = wrap(async (req, res) => res.status(201).json(await Product.create(pick(req.body, FIELDS))));
export const update = wrap(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, pick(req.body, FIELDS), { new: true, runValidators: true });
  if (!p) throw new HttpError(404, 'Product not found');
  res.json(p);
});
export const remove = wrap(async (req, res) => {
  // Soft delete keeps old hampers and quotations intact
  if (!(await Product.findByIdAndUpdate(req.params.id, { active: false }))) throw new HttpError(404, 'Product not found');
  res.json({ message: 'Product deleted' });
});
