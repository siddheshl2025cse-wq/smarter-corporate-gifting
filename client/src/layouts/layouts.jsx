import { useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Leaf, Gift, LayoutDashboard, Package, Users, FileText, Truck, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Loading } from '../components/ui';

const Brand = () => <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold"><span className="rounded-lg bg-gold p-1.5 text-forest-dark"><Leaf size={16} /></span>Kottrav.ai</Link>;
export function Protected({ role, children }) {
  const { user, ready } = useApp(); const loc = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
export function Shell() {
  const { user, logout, items } = useApp(); const [open, setOpen] = useState(false); const nav = useNavigate();
  const links = [['/', 'Home'], ['/products', 'Gifts'], ['/recommend', 'AI Recommendations'], ['/hamper', `Hamper (${items.length})`], ...(user ? [['/quotations', 'Quotations'], ['/orders', 'Orders']] : []), ...(user?.role === 'admin' ? [['/admin', 'Admin']] : [])];
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-paper/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-3 px-4 py-3 text-forest">
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu"><Menu /></button>
          <div className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-4 text-sm font-bold lg:flex lg:w-auto lg:flex-row lg:items-center`} onClick={() => setOpen(false)}>
            {links.map(([to, t]) => <NavLink end={to === '/'} key={to} to={to} className={({ isActive }) => isActive ? 'text-gold' : 'hover:text-gold'}>{t}</NavLink>)}
            {user ? <button className="btn-ghost" onClick={() => { logout(); nav('/'); }}><LogOut size={14} />Logout</button> : <Link className="btn-primary" to="/login">Sign in</Link>}
          </div>
        </nav>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="mt-16 bg-forest-dark text-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-4 py-10">
          <div><Brand /><p className="mt-2 max-w-xs text-sm opacity-70">Sustainable corporate gifting for Indian teams.</p></div>
          <div className="flex flex-col gap-2 text-sm"><Link to="/products">Browse gifts</Link><Link to="/recommend">AI recommendations</Link><Link to="/hamper">Build a hamper</Link></div>
        </div>
      </footer>
    </div>
  );
}
export function AdminLayout() {
  const { logout } = useApp(); const nav = useNavigate();
  const links = [['/admin', 'Overview', LayoutDashboard], ['/admin/products', 'Products', Package], ['/admin/customers', 'Customers', Users], ['/admin/quotations', 'Quotations', FileText], ['/admin/orders', 'Orders', Truck], ['/products', 'Storefront', Gift]];
  return (
    <div className="min-h-screen md:flex">
      <aside className="flex gap-1 overflow-x-auto bg-forest-dark p-4 text-cream md:w-60 md:flex-col">
        <div className="mb-4 hidden md:block"><Brand /></div>
        {links.map(([to, t, I]) => <NavLink end key={to} to={to} className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-bold ${isActive ? 'bg-gold text-forest-dark' : 'hover:bg-white/10'}`}><I size={16} />{t}</NavLink>)}
        <button className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold md:mt-auto" onClick={() => { logout(); nav('/'); }}><LogOut size={16} />Logout</button>
      </aside>
      <main className="min-w-0 flex-1"><Outlet /></main>
    </div>
  );
}
