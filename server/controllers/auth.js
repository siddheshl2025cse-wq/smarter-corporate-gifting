import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError, wrap } from '../utils/http.js';

const session = (u) => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: { id: u._id, name: u.name, email: u.email, companyName: u.companyName, role: u.role } });

export const register = wrap(async (req, res) => {
  const { name, email, password, companyName } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'Email and a password of at least 8 characters are required');
  if (await User.exists({ email: email.toLowerCase().trim() })) throw new HttpError(409, 'Email already registered');
  const user = await User.create({ name, email, companyName, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});
export const login = wrap(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, 'Invalid email or password');
  res.json(session(user));
});
export const me = (req, res) => res.json({ user: session(req.user).user });
