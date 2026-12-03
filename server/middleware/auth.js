import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError, wrap } from '../utils/http.js';

export const protect = wrap(async (req, _res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) throw new HttpError(401, 'Please log in');
  let id;
  try { id = jwt.verify(token, process.env.JWT_SECRET).id; } catch { throw new HttpError(401, 'Session expired, log in again'); }
  req.user = await User.findById(id);
  if (!req.user) throw new HttpError(401, 'Account not found');
  next();
});
export const adminOnly = (req, _res, next) => next(req.user.role === 'admin' ? undefined : new HttpError(403, 'Admin access required'));
