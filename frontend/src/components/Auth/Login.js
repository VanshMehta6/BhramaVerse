import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useSeo from '../../hooks/useSeo';
import AuthLayout from './AuthLayout';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  useSeo({ title: 'Log in', description: 'Log in to BrahmaVerse to save favorites, track your learning and keep private reflections.' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const success = await login(email, password); // shows its own error toast on failure
    setLoading(false);
    if (success) navigate(location.state?.from || '/dashboard', { replace: true });
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your journey" footer={<>New to BrahmaVerse? <Link className="text-purple-300 underline" to="/register">Create an account</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="label" htmlFor="login-email">Email</label><input id="login-email" type="email" autoComplete="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="login-password">Password</label><input id="login-password" type="password" autoComplete="current-password" className="input" required value={password} onChange={(e) => setPassword(e.target.value)} /><div className="mt-2 text-right"><Link className="text-sm text-purple-300 underline" to="/forgot-password">Forgot password?</Link></div></div>
        <p className="text-xs text-gray-400">Email not verified? <Link className="text-purple-300 underline" to="/verify-email">Resend verification email</Link>.</p>
        <button className="btn btn-primary w-full py-3" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      </form>
    </AuthLayout>
  );
};

export default Login;
