export const PACKAGING = { 'Kraft Box': 60, 'Jute Pouch': 90, 'Bamboo Crate': 220, 'Premium Rigid Box': 180 };
export const BOX_STYLES = ['Classic', 'Festive', 'Minimal', 'Executive'];
export const MESSAGE_FEE = 35;
export const DEFAULT_GST = 18;
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** items: [{price, quantity}] per hamper. bulk: number of hampers. */
export function calculate({ items, packaging, customMessage, bulk = 1, gstRate = DEFAULT_GST }) {
  if (!(packaging in PACKAGING)) throw new Error('Invalid packaging option');
  if (!Number.isInteger(bulk) || bulk < 1) throw new Error('Quantity must be a positive whole number');
  const unitProducts = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const unitPackaging = PACKAGING[packaging];
  const unitCustom = customMessage?.trim() ? MESSAGE_FEE : 0;
  const subtotal = round(unitProducts * bulk);
  const packagingCharges = round(unitPackaging * bulk);
  const customizationCharges = round(unitCustom * bulk);
  const taxable = round(subtotal + packagingCharges + customizationCharges);
  const tax = round((taxable * gstRate) / 100);
  return { unitPrice: round(unitProducts + unitPackaging + unitCustom), subtotal, packagingCharges, customizationCharges, gstRate, tax, finalAmount: round(taxable + tax) };
}
