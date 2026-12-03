const OCCASION_TAGS = {
  'Employee appreciation': ['appreciation', 'wellness', 'desk'],
  'Corporate events': ['events', 'merchandise', 'bulk'],
  'Festivals': ['festive', 'organic', 'decor'],
  'Client gifting': ['premium', 'client', 'executive'],
  'Employee onboarding': ['onboarding', 'stationery', 'desk'],
  'Annual celebrations': ['celebration', 'premium', 'festive'],
};
const words = (s = '') => s.toLowerCase().match(/[a-z]{3,}/g) || [];

export function ruleBased(products, q) {
  const budget = Number(q.budget), count = Number(q.recipients);
  const wanted = new Set([...(OCCASION_TAGS[q.occasion] || []), ...words(q.preferences), ...words(q.recipientType), ...words(q.requirements)]);
  const eligible = products.filter((p) => p.price <= budget && p.stock >= count && (q.sustainability !== 'Strictly eco-friendly' || p.ecoFriendly));
  const ranked = eligible.map((p) => {
    const text = new Set([...(p.tags || []), ...words(p.name), ...words(p.category)]);
    const matches = [...wanted].filter((w) => text.has(w));
    const weight = q.sustainability === 'No preference' ? 0.1 : 0.4;
    return { p, matches, score: matches.length * 15 + p.sustainabilityScore * weight };
  }).sort((a, b) => b.score - a.score).slice(0, 6);

  const picks = ranked.map(({ p, matches }) => ({
    id: String(p._id),
    reason: `Fits your ₹${budget} budget${matches.length ? ` and matches: ${matches.slice(0, 3).join(', ')}` : ''}. ${p.stock} units in stock.`,
  }));
  // Greedy combinations that stay within the per-gift budget
  const combinations = [];
  for (let start = 0; start < ranked.length && combinations.length < 3; start++) {
    let total = 0; const ids = [];
    for (const { p } of ranked.slice(start)) if (total + p.price <= budget && ids.length < 4) { total += p.price; ids.push(String(p._id)); }
    if (ids.length > 1 && !combinations.some((c) => ids.every((i) => c.ids.includes(i)))) combinations.push({ title: `Combo ${combinations.length + 1}`, ids });
  }
  return { picks, combinations };
}

/** Rebuilds every fact from database records, so AI output can never invent names, prices or stock. */
export function hydrate(raw, products, q) {
  const map = new Map(products.map((p) => [String(p._id), p]));
  const budget = Number(q.budget), count = Number(q.recipients);
  const ok = (p) => p && p.price <= budget && p.stock >= count && (q.sustainability !== 'Strictly eco-friendly' || p.ecoFriendly);
  const seen = new Set();
  const recommendations = (raw.picks || []).filter((x) => ok(map.get(x.id)) && !seen.has(x.id) && seen.add(x.id)).map((x) => {
    const p = map.get(x.id);
    return { product: p, reason: String(x.reason || '').slice(0, 400), estimatedCost: p.price, sustainabilityBenefit: p.sustainabilityInfo };
  });
  const combinations = (raw.combinations || []).map((c) => {
    const list = [...new Set(c.ids || [])].map((i) => map.get(i)).filter(ok);
    return { title: String(c.title || 'Combo').slice(0, 80), products: list, perGift: list.reduce((s, p) => s + p.price, 0) };
  }).filter((c) => c.products.length > 1 && c.perGift <= budget).map((c) => ({ ...c, totalBudget: c.perGift * count }));
  const perGift = combinations[0]?.perGift ?? recommendations[0]?.estimatedCost ?? 0;
  return { recommendations, combinations, perGift, totalEstimatedBudget: perGift * count };
}
