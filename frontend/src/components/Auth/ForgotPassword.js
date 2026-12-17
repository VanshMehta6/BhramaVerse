import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import useSeo from '../../hooks/useSeo';
import api from '../../services/api';
import { errorMessage } from '../../services/api';

export default function ForgotPassword() {
  useSeo({ title: 'Forgot password', description: 'Request a secure, single-use password reset link for your BrahmaVerse account.' });
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); try { const r = await api.post('/auth/forgot-password', { email }); setSent(true); toast.success(r.data.data.message); } catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); } };
  return <AuthLayout title="Reset your password" subtitle="We will email a single-use reset link." footer={<Link className="text-purple-300 underline" to="/login">Back to login</Link>}>
    {sent ? <p role="status" className="text-sm text-gray-300">If an account exists for this address, reset instructions have been requested. Check inbox and spam folder; if no email arrives, contact support.</p> : <form onSubmit={submit} className="space-y-4"><label className="label" htmlFor="forgot-email">Email</label><input id="forgot-email" className="input" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /><button className="btn btn-primary w-full" disabled={busy}>{busy?'Sending…':'Send reset link'}</button></form>}
  </AuthLayout>;
}
