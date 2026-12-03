import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
const Ctx = createContext();
export const useApp = () => useContext(Ctx);
const read = () => { try { return JSON.parse(localStorage.getItem('hamper')) || []; } catch { return []; } };

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState(read);
  useEffect(() => { localStorage.setItem('hamper', JSON.stringify(items)); }, [items]);
  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => {}).finally(() => setReady(true));
  }, []);
  const signIn = ({ token, user }) => { localStorage.setItem('token', token); setUser(user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); setItems([]); };
  const add = (p) => {
    setItems((l) => l.some((i) => i.product._id === p._id) ? l.map((i) => i.product._id === p._id ? { ...i, quantity: Math.min(100, i.quantity + 1) } : i) : [...l, { product: p, quantity: 1 }]);
    toast.success(`${p.name} added to hamper`);
  };
  const setQty = (id, n) => setItems((l) => n < 1 ? l.filter((i) => i.product._id !== id) : l.map((i) => i.product._id === id ? { ...i, quantity: Math.min(100, n) } : i));
  return <Ctx.Provider value={{ user, ready, signIn, logout, items, setItems, add, setQty }}>{children}</Ctx.Provider>;
}
