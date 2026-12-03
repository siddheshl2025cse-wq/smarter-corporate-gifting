import { Setting } from '../models/index.js';
import { DEFAULT_GST } from '../utils/pricing.js';
import { HttpError, wrap } from '../utils/http.js';
export const getGst = async () => (await Setting.findOne({ key: 'main' }))?.gstRate ?? DEFAULT_GST;
export const setGst = wrap(async (req, res) => {
  const gstRate = Number(req.body.gstRate);
  if (!(gstRate >= 0 && gstRate <= 50)) throw new HttpError(400, 'GST rate must be between 0 and 50');
  await Setting.updateOne({ key: 'main' }, { gstRate }, { upsert: true });
  res.json({ gstRate });
});
