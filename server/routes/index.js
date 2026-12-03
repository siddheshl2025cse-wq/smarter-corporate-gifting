import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import * as auth from '../controllers/auth.js';
import * as products from '../controllers/products.js';
import * as ai from '../controllers/ai.js';
import * as hampers from '../controllers/hampers.js';
import * as quotes from '../controllers/quotations.js';
import * as orders from '../controllers/orders.js';
import * as admin from '../controllers/admin.js';
import { setGst } from '../controllers/settings.js';

const r = Router();
const isAdmin = [protect, adminOnly];

r.post('/auth/register', auth.register);
r.post('/auth/login', auth.login);
r.get('/auth/me', protect, auth.me);

r.get('/products', products.list);
r.get('/products/:id', products.get);
r.post('/products', isAdmin, products.create);
r.put('/products/:id', isAdmin, products.update);
r.delete('/products/:id', isAdmin, products.remove);

r.post('/ai/recommendations', protect, ai.recommend);

r.get('/pricing', hampers.options);
r.post('/hampers', protect, hampers.create);
r.get('/hampers', protect, hampers.list);
r.get('/hampers/:id', protect, hampers.get);
r.put('/hampers/:id', protect, hampers.update);
r.delete('/hampers/:id', protect, hampers.remove);

r.post('/quotations', protect, quotes.create);
r.get('/quotations', protect, quotes.list);
r.get('/quotations/:id', protect, quotes.get);
r.put('/quotations/:id/request', protect, quotes.requestConfirmation);

r.post('/orders', protect, orders.create);
r.get('/orders', protect, orders.list);
r.get('/orders/:id', protect, orders.get);

r.get('/admin/dashboard', isAdmin, admin.dashboard);
r.get('/admin/customers', isAdmin, admin.customers);
r.get('/admin/customers/:id', isAdmin, admin.customer);
r.get('/admin/orders', isAdmin, orders.listAll);
r.put('/admin/orders/:id/status', isAdmin, orders.setStatus);
r.put('/admin/quotations/:id/status', isAdmin, quotes.setStatus);
r.put('/admin/settings', isAdmin, setGst);
export default r;
