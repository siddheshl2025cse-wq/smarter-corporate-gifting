const C = { s: 'Eco-friendly stationery', b: 'Bamboo products', r: 'Reusable bottles', o: 'Organic gift sets', d: 'Desk accessories', m: 'Corporate merchandise', g: 'Sustainable bags', p: 'Personalized gifts' };
const art = (emoji, hue) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${hue},38%,92%)"/><stop offset="1" stop-color="hsl(${hue},32%,76%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="200" cy="150" r="92" fill="#fff" opacity=".55"/><ellipse cx="200" cy="232" rx="70" ry="8" opacity=".08"/><text x="200" y="185" font-size="100" text-anchor="middle">${emoji}</text></svg>`);
// name, category, price, score, stock, eco, emoji, hue, tags, description, sustainability
const rows = [
  ['Seed Paper Notebook', 's', 249, 94, 1200, true, '📓', 95, 'stationery onboarding events', 'A5 ruled notebook with a plantable seed-paper cover.', 'Recycled pages; the cover grows into herbs.'],
  ['Plantable Pencil Set', 's', 149, 92, 2000, true, '✏️', 45, 'stationery events bulk', 'Ten pencils with seed capsules at the tip.', 'Made from recycled newspaper.'],
  ['Recycled Paper Planner', 's', 399, 86, 800, true, '📔', 30, 'stationery desk onboarding celebration', 'Undated yearly planner with soy ink.', 'FSC-recycled paper and soy inks.'],
  ['Bamboo Desk Organiser', 'b', 699, 90, 450, true, '🗂️', 75, 'desk bamboo appreciation onboarding', 'Five-compartment organiser in polished bamboo.', 'Bamboo regrows quickly without replanting.'],
  ['Bamboo Wireless Charger', 'b', 1299, 72, 300, true, '🔋', 80, 'tech desk premium client executive', '10W Qi charging pad with bamboo finish.', 'Bamboo body replaces virgin plastic.'],
  ['Bamboo Cutlery Kit', 'b', 329, 93, 900, true, '🥢', 90, 'wellness travel bamboo', 'Spoon, fork, knife and straw in a cotton roll.', 'Cuts single-use plastic.'],
  ['Copper Water Bottle', 'r', 849, 85, 600, true, '🏺', 20, 'wellness festive appreciation bottle', '950 ml seamless pure copper bottle.', 'Long-life and fully recyclable.'],
  ['Insulated Steel Bottle', 'r', 649, 80, 1500, true, '🍶', 200, 'bottle wellness onboarding events bulk', '750 ml double-wall vacuum flask.', 'Replaces hundreds of disposable bottles.'],
  ['Bamboo Lid Tumbler', 'r', 549, 82, 700, true, '🥤', 170, 'bottle desk coffee appreciation', '350 ml steel tumbler with bamboo lid.', 'Reusable alternative to paper cups.'],
  ['Organic Tea Collection', 'o', 799, 88, 500, true, '🍵', 110, 'organic wellness festive client', 'Four estate-grown teas in a gift box.', 'Organically farmed, plastic-free sachets.'],
  ['Dry Fruit and Honey Hamper', 'o', 1499, 78, 350, true, '🍯', 40, 'organic festive celebration premium client', 'Almonds, cashews, figs and raw honey in glass jars.', 'Reusable glass packaging.'],
  ['Handmade Soy Candle Set', 'o', 599, 84, 400, true, '🕯️', 10, 'festive decor wellness celebration', 'Three soy wax candles with natural oils.', 'Plant-based wax in reusable tins.'],
  ['Cork Mouse Pad', 'd', 299, 89, 1000, true, '🖱️', 28, 'desk tech onboarding', 'Non-slip natural cork pad.', 'Cork is harvested without felling trees.'],
  ['Desk Succulent Planter', 'd', 449, 91, 250, true, '🪴', 130, 'desk decor wellness appreciation', 'Live succulent in a ceramic pot.', 'A living, packaging-light gift.'],
  ['Executive Wooden Desk Set', 'd', 2199, 70, 150, true, '🖋️', 25, 'desk executive premium client', 'Pen stand, card holder and clock in sheesham wood.', 'Crafted from plantation timber.'],
  ['Organic Cotton T-Shirt', 'm', 499, 76, 1800, true, '👕', 160, 'merchandise events onboarding bulk', 'Unisex 180 GSM tee ready for branding.', 'Organic cotton uses fewer chemicals.'],
  ['Branded Metal Pen', 'm', 199, 35, 3000, false, '🖊️', 220, 'merchandise events bulk stationery', 'Refillable metal ball pen with laser logo.', 'Refillable body reduces waste.'],
  ['Bluetooth Speaker', 'm', 1799, 20, 200, false, '🔊', 260, 'tech merchandise premium celebration', 'Compact 10W portable speaker.', 'Not marketed as eco-friendly.'],
  ['Jute Laptop Bag', 'g', 899, 87, 650, true, '💼', 35, 'bag onboarding client executive', 'Padded 15-inch bag in laminated jute.', 'Natural jute fibre exterior.'],
  ['Canvas Tote Bag', 'g', 229, 83, 2500, true, '👜', 55, 'bag events bulk festive merchandise', 'Heavy cotton tote with inner pocket.', 'Reusable replacement for plastic bags.'],
  ['Engraved Wooden Photo Frame', 'p', 749, 74, 300, true, '🖼️', 15, 'personalized appreciation celebration decor', 'Frame with a custom engraved message.', 'Reclaimed-wood finish.'],
  ['Personalised Cork Diary', 'p', 549, 88, 500, true, '📒', 32, 'personalized stationery client appreciation', 'Cork-bound diary with name embossing.', 'Cork cover with recycled paper.'],
];
export default rows.map(([name, c, price, sustainabilityScore, stock, ecoFriendly, e, hue, tags, description, sustainabilityInfo]) =>
  ({ name, category: C[c], price, sustainabilityScore, stock, ecoFriendly, image: art(e, hue), tags: tags.split(' '), description, sustainabilityInfo }));
