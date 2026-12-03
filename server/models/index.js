import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true, index: true });
const opts = { timestamps: true };

export const CATEGORIES = ['Eco-friendly stationery', 'Bamboo products', 'Reusable bottles', 'Organic gift sets', 'Desk accessories', 'Corporate merchandise', 'Sustainable bags', 'Personalized gifts'];
export const ORDER_STATUSES = ['Pending', 'Quotation Generated', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export const QUOTE_STATUSES = ['Generated', 'Confirmation Requested', 'Approved', 'Rejected', 'Ordered'];

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  passwordHash: { type: String, required: true, select: false },
  companyName: { type: String, trim: true, default: '' },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, opts));

const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, enum: CATEGORIES, required: true, index: true },
  price: { type: Number, required: true, min: 1 },
  image: { type: String, default: '' },
  ecoFriendly: { type: Boolean, default: true },
  sustainabilityScore: { type: Number, min: 0, max: 100, default: 50 },
  sustainabilityInfo: { type: String, default: '' },
  tags: [String],
  stock: { type: Number, min: 0, default: 0 },
  active: { type: Boolean, default: true },
}, opts);
productSchema.index({ price: 1 });
export const Product = model('Product', productSchema);

export const Hamper = model('Hamper', new Schema({
  userId: ref('User'),
  name: { type: String, default: 'My Hamper' },
  products: [{ _id: false, productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true }, quantity: { type: Number, min: 1, max: 100, required: true } }],
  packaging: { type: String, required: true },
  boxStyle: { type: String, default: 'Classic' },
  customMessage: { type: String, maxlength: 300, default: '' },
  subtotal: Number,
  totalPrice: Number,
}, opts));

export const Quotation = model('Quotation', new Schema({
  quotationNumber: { type: String, unique: true, required: true },
  userId: ref('User'),
  hamperId: ref('Hamper'),
  customerName: String, companyName: { type: String, required: true },
  items: [{ _id: false, productId: Schema.Types.ObjectId, name: String, unitPrice: Number, quantity: Number, total: Number }],
  packaging: String, boxStyle: String, customMessage: String,
  quantity: { type: Number, min: 1, required: true },
  unitPrice: Number, subtotal: Number, packagingCharges: Number, customizationCharges: Number, gstRate: Number, tax: Number, finalAmount: Number,
  status: { type: String, enum: QUOTE_STATUSES, default: 'Generated' },
}, opts));

export const Order = model('Order', new Schema({
  orderNumber: { type: String, unique: true, required: true },
  userId: ref('User'),
  quotationId: { ...ref('Quotation'), unique: true },
  companyName: { type: String, required: true },
  contactPhone: { type: String, required: true, match: /^[+\d][\d\s-]{7,15}$/ },
  deliveryAddress: { type: String, required: true },
  deliveryDate: { type: Date, required: true },
  specialInstructions: { type: String, default: '' },
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ORDER_STATUSES, default: 'Pending', index: true },
  history: [{ _id: false, status: String, at: { type: Date, default: Date.now } }],
}, opts));

export const Setting = model('Setting', new Schema({ key: { type: String, unique: true }, gstRate: { type: Number, min: 0, max: 50 } }));
