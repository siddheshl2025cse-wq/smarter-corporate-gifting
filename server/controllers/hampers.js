import { Hamper, Product } from '../models/index.js';
import { calculate, PACKAGING, BOX_STYLES, MESSAGE_FEE } from '../utils/pricing.js';
import { HttpError, wrap, pick } from '../utils/http.js';
import { getGst } from './settings.js';

async function build(body) {
  const data = pick(body, ['name', 'products', 'packaging', 'boxStyle', 'customMessage']);
  if (!Array.isArray(data.products) || !data.products.length) throw new HttpError(400, 'Add at least one product');
  if (!(data.packaging in PACKAGING) || !BOX_STYLES.includes(data.boxStyle)) throw new HttpError(400, 'Choose valid packaging and box style');
  if (data.products.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1)) throw new HttpError(400, 'Invalid quantity');
  const found = await Product.find({ _id: { $in: data.products.map((i) => i.productId) }, active: true });
  const items = data.products.map((i) => {
    const p = found.find((f) => String(f._id) === String(i.productId));
    if (!p) throw new HttpError(400, 'A product in this hamper is no longer available');
    return { price: p.price, quantity: i.quantity };
  });
  const c = calculate({ items, packaging: data.packaging, customMessage: data.customMessage, gstRate: await getGst() });
  return { ...data, subtotal: c.subtotal, totalPrice: c.finalAmount };
}
const own = async (req) => {
  const h = await Hamper.findOne({ _id: req.params.id, userId: req.user._id }).populate('products.productId');
  if (!h) throw new HttpError(404, 'Hamper not found');
  return h;
};
export const options = wrap(async (_req, res) => res.json({ packaging: PACKAGING, boxStyles: BOX_STYLES, messageFee: MESSAGE_FEE, gstRate: await getGst() }));
export const create = wrap(async (req, res) => res.status(201).json(await Hamper.create({ ...(await build(req.body)), userId: req.user._id })));
export const list = wrap(async (req, res) => res.json(await Hamper.find({ userId: req.user._id }).populate('products.productId').sort('-createdAt')));
export const get = wrap(async (req, res) => res.json(await own(req)));
export const update = wrap(async (req, res) => { const h = await own(req); h.set(await build(req.body)); res.json(await h.save()); });
export const remove = wrap(async (req, res) => { await (await own(req)).deleteOne(); res.json({ message: 'Hamper deleted' }); });
