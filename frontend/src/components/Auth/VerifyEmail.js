import React, { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import useSeo from '../../hooks/useSeo';
import api, { errorMessage } from '../../services/api';

export default function VerifyEmail() {
  useSeo({ title: 'Verify email', description: 'Verify your BrahmaVerse email address to activate account access.' });
  const [params] = useSearchParams();
  const location = useLocation();
  const token = new URLSearchParams((location.hash || '').replace(/^#/, '')).get('token') || ''; 
  const initialEmail = params.get('email') || '';
  const sent = params.get('sent') === '1';
  const deliveryPending = params.get('pending') === '1';
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [showResend, setShowResend] = useState(!token);
  const [status, setStatus] = useState(sent
    ? (deliveryPending
      ? 'Account created, but email delivery could not be confirmed. Configure the mail service, then request a new verification email.'
      : 'Account created. Check your inbox and spam folder for your verification link.')
    : '');
  const [error, setError] = useState('');

  // Require an explicit click. Email-security scanners often pre-open links; automatic
  // redemption would consume a single-use token before the actual user sees the page.
  const verify = async () => {
    if (!token || busy || verified) return;
    setBusy(true); setError('');
    try {
      const response = await api.post('/auth/verify-email', { token });
      setVerified(true);
      window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
      setStatus(response.data.data.message || 'Email verified. You can log in.');
      toast.success('Email verified.');
    } catch (err) {
      setError(errorMessage(err));
      setShowResend(true);
    } finally {
      setBusy(false);
    }
  };

  const resend = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await api.post('/auth/resend-verification', { email });
      setStatus(response.data.data.message);
      toast.success('If this account needs verification, a new email has been requested.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Verify your email" subtitle="Email verification protects account access." footer={<Link className="text-purple-300 underline" to="/login">Go to login</Link>}>
      {status && <p role="status" className="text-sm text-gray-300 mb-4">{status}</p>}
      {error && <p role="alert" className="text-sm text-red-300 mb-4">{error}</p>}
      {token && !verified && <button type="button" className="btn btn-primary w-full" onClick={verify} disabled={busy}>{busy ? 'Verifying…' : 'Verify email address'}</button>}
      {verified && <Link className="btn btn-primary block text-center" to="/login">Continue to login</Link>}
      {(!token || showResend) && <form onSubmit={resend} className="space-y-4"><label className="label" htmlFor="verify-email">Email address</label><input id="verify-email" type="email" autoComplete="email" className="input" required value={email} onChange={(event) => setEmail(event.target.value)} /><button className="btn btn-primary w-full" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Resend verification email'}</button></form>}
    </AuthLayout>
  );
}
