import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import { useApp } from '../context/AppContext';
import { Field } from '../components/ui';

export default function Auth({ mode }) {
  const reg = mode === 'register'; const { signIn } = useApp(); const nav = useNavigate(); const loc = useLocation(); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const { data } = await api.post(`/auth/${mode}`, Object.fromEntries(new FormData(e.target))); signIn(data); toast.success('Welcome, ' + data.user.name); nav(loc.state?.from || (data.user.role === 'admin' ? '/admin' : '/recommend')); }
    catch (err) { toast.error(errorText(err)); } finally { setBusy(false); }
  };
  return (
    <div className="page !max-w-md"><form key={mode} onSubmit={submit} className="card space-y-4 !p-8">
      <h1 className="text-3xl text-forest">{reg ? 'Create your account' : 'Welcome back'}</h1>
      {reg && <><Field label="Full name"><input className="input" name="name" required /></Field><Field label="Company name"><input className="input" name="companyName" required /></Field></>}
      <Field label="Email"><input className="input" type="email" name="email" required /></Field>
      <Field label="Password"><input className="input" type="password" name="password" minLength={reg ? 8 : 1} required /></Field>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Register' : 'Log in'}</button>
      <p className="text-center text-sm">{reg ? <>Have an account? <Link className="font-bold text-forest" to="/login">Log in</Link></> : <>New here? <Link className="font-bold text-forest" to="/register">Register</Link></>}</p>
    </form></div>
  );
}
