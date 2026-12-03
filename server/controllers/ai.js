import { Product } from '../models/index.js';
import { askGemini } from '../services/gemini.js';
import { ruleBased, hydrate } from '../services/recommender.js';
import { HttpError, wrap, pick } from '../utils/http.js';

export const recommend = wrap(async (req, res) => {
  const q = pick(req.body, ['budget', 'recipients', 'occasion', 'recipientType', 'preferences', 'sustainability', 'requirements']);
  if (!(Number(q.budget) > 0) || !(Number.isInteger(Number(q.recipients)) && Number(q.recipients) > 0)) throw new HttpError(400, 'Enter a valid budget and number of recipients');
  const products = await Product.find({ active: true, price: { $lte: Number(q.budget) }, stock: { $gte: Number(q.recipients) } }).lean();
  let source = 'rules', result;
  if (process.env.GEMINI_API_KEY && products.length) {
    try { result = hydrate(await askGemini(products.map((p) => ({ ...p })), q), products, q); if (result.recommendations.length) source = 'gemini'; }
    catch (e) { console.warn('Gemini unavailable, using rules:', e.message); }
  }
  if (source === 'rules') result = hydrate(ruleBased(products, q), products, q);
  res.json({ source, ...result });
});
