import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { Product, User, Setting } from '../models/index.js';
import products from './products.js';

await connectDB();
for (const p of products) await Product.updateOne({ name: p.name }, { $setOnInsert: p }, { upsert: true, runValidators: true });
const email = (process.env.ADMIN_EMAIL || 'admin@kottrav.ai').toLowerCase();
if (!process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_PASSWORD in .env');
if (!(await User.exists({ email }))) await User.create({ name: 'Admin', email, role: 'admin', passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10) });
await Setting.updateOne({ key: 'main' }, { $setOnInsert: { gstRate: 18 } }, { upsert: true });
console.log(`Seeded ${products.length} products. Admin: ${email}`);
await mongoose.disconnect();
