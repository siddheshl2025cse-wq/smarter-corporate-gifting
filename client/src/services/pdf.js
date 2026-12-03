import { jsPDF } from 'jspdf';
const inr = (n) => 'INR ' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 });
export function downloadQuotation(q) {
  const d = new jsPDF(); let y = 18;
  const line = (text, x = 14, size = 10) => { d.setFontSize(size); d.text(String(text), x, y); };
  const next = (h = 7) => { y += h; if (y > 280) { d.addPage(); y = 18; } };
  d.setTextColor(20, 67, 47); line('Kottrav.ai', 14, 22); line('QUOTATION', 160, 14); d.setTextColor(35, 40, 38); next(12);
  line(`No: ${q.quotationNumber}`); next(); line(`Date: ${new Date(q.createdAt).toLocaleDateString('en-IN')}`); next();
  line(`Customer: ${q.customerName}`); next(); line(`Company: ${q.companyName}`); next(); line(`Hampers: ${q.quantity}  |  Packaging: ${q.packaging}  |  Box: ${q.boxStyle}`); next(10);
  d.setFont(undefined, 'bold'); line('Product'); line('Qty', 105); line('Unit price', 125); line('Total', 165); d.setFont(undefined, 'normal'); next(2); d.line(14, y, 196, y); next();
  q.items.forEach((i) => { line(i.name.slice(0, 48)); line(i.quantity, 105); line(inr(i.unitPrice), 125); line(inr(i.total), 165); next(); });
  d.line(14, y, 196, y); next();
  [['Product subtotal', q.subtotal], ['Packaging charges', q.packagingCharges], ['Customization charges', q.customizationCharges], [`GST (${q.gstRate}%)`, q.tax], ['Total quotation', q.finalAmount]]
    .forEach(([k, v]) => { line(k, 110); line(inr(v), 165); next(); });
  d.save(`${q.quotationNumber}.pdf`);
}
