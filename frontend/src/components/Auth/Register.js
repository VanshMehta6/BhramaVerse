import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useSeo from '../../hooks/useSeo';
import AuthLayout from './AuthLayout';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  useSeo({ title: 'Create an account', description: 'Create a free BrahmaVerse account to save favorites, track progress and write private reflections.' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) { setError('Password must be at least 8 characters and include a letter and a number'); return; }
    setError('');
    setLoading(true);
    const result = await register(form.name, form.email, form.password);
    setLoading(false);
    if (result) navigate(`/verify-email?sent=1&pending=${result.deliveryPending ? '1' : '0'}&email=${encodeURIComponent(form.email)}`, { replace: true });
  };

  return (
    <AuthLayout title="Create your account" subtitle="Free. Your reflections stay private." footer={<>Already registered? <Link className="text-purple-300 underline" to="/login">Log in</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {error && <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-3" role="alert">{error}</p>}
        <div><label className="label" htmlFor="reg-name">Display name</label><input id="reg-name" autoComplete="name" className="input" required minLength={2} maxLength={50} value={form.name} onChange={set('name')} /></div>
        <div><label className="label" htmlFor="reg-email">Email</label><input id="reg-email" type="email" autoComplete="email" className="input" required value={form.email} onChange={set('email')} /></div>
        <div><label className="label" htmlFor="reg-password">Password</label><input id="reg-password" type="password" autoComplete="new-password" className="input" required minLength={8} aria-describedby="pw-help" value={form.password} onChange={set('password')} /><p id="pw-help" className="text-xs text-gray-500 mt-1">At least 8 characters, with a letter and a number.</p></div>
        <div><label className="label" htmlFor="reg-confirm">Confirm password</label><input id="reg-confirm" type="password" autoComplete="new-password" className="input" required value={form.confirm} onChange={set('confirm')} /></div>
        <p className="text-xs text-gray-400">By registering you agree to the <Link className="text-purple-300 underline" to="/terms">Terms</Link> and acknowledge the <Link className="text-purple-300 underline" to="/privacy">Privacy Policy</Link>.</p>
        <button className="btn btn-primary w-full py-3" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  );
};

export default Register;
