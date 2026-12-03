import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../utils/pricing.js';
import { ruleBased, hydrate } from '../services/recommender.js';
import seed from '../seed/products.js';

const products = seed.map((p, i) => ({ ...p, _id: `id${i}` }));
const q = { budget: 1000, recipients: 50, occasion: 'Employee onboarding', sustainability: 'Strictly eco-friendly' };

test('quotation totals', () => {
  const r = calculate({ items: [{ price: 249, quantity: 2 }, { price: 649, quantity: 1 }], packaging: 'Kraft Box', customMessage: 'Hi', bulk: 100, gstRate: 18 });
  assert.equal(r.subtotal, 114700); assert.equal(r.packagingCharges, 6000); assert.equal(r.customizationCharges, 3500);
  assert.equal(r.tax, 22356); assert.equal(r.finalAmount, 146556);
});
test('invalid input rejected', () => {
  assert.throws(() => calculate({ items: [], packaging: 'x' }));
  assert.throws(() => calculate({ items: [], packaging: 'Kraft Box', bulk: 0 }));
});
test('rules respect budget, stock and eco filter', () => {
  const r = hydrate(ruleBased(products, q), products, q);
  assert.ok(r.recommendations.length);
  assert.ok(r.recommendations.every((x) => x.product.price <= 1000 && x.product.stock >= 50 && x.product.ecoFriendly));
  assert.ok(r.combinations.every((c) => c.perGift <= 1000 && c.totalBudget === c.perGift * 50));
});
test('invented AI products are dropped', () => {
  const r = hydrate({ picks: [{ id: 'fake' }, { id: 'id0' }, { id: 'id0' }], combinations: [{ ids: ['fake', 'id0'] }] }, products, q);
  assert.equal(r.recommendations.length, 1); assert.equal(r.combinations.length, 0);
});
test('at least 20 seed products', () => assert.ok(products.length >= 20));
