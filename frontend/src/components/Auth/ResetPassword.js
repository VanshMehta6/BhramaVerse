import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import useSeo from '../../hooks/useSeo';
import api, { errorMessage } from '../../services/api';

export default function ResetPassword() {
  useSeo({ title: 'Reset password', description: 'Set a new password using your secure, single-use BrahmaVerse reset link.' });
  const location = useLocation(); const token = new URLSearchParams((location.hash || '').replace(/^#/, '')).get('token') || ''; const navigate = useNavigate();
  const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState(''); const [busy,setBusy]=useState(false); const [done,setDone]=useState(false); const [error,setError]=useState('');
  const submit=async(e)=>{e.preventDefault();setError('');if(password!==confirm){setError('Passwords do not match.');return;}if(password.length<8||!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)){setError('Use at least 8 characters, including a letter and a number.');return;}setBusy(true);try{const r=await api.post('/auth/reset-password',{token,password});toast.success(r.data.data.message);window.history.replaceState({},document.title,`${window.location.pathname}${window.location.search}`);setDone(true);setTimeout(()=>navigate('/login',{replace:true}),1200);}catch(err){setError(errorMessage(err));}finally{setBusy(false);}};
  return <AuthLayout title="Choose new password" subtitle="Reset links expire after one hour." footer={<Link className="text-purple-300 underline" to="/login">Back to login</Link>}>
    {done?<p role="status">Password updated. Redirecting to login…</p>:!token?<p role="alert" className="text-red-300">Reset token missing. <Link to="/forgot-password" className="underline">Request another link</Link>.</p>:<form onSubmit={submit} className="space-y-4">{error&&<p role="alert" className="text-sm text-red-300">{error}</p>}<label className="label" htmlFor="new-password">New password</label><input id="new-password" className="input" type="password" autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)}/><label className="label" htmlFor="confirm-password">Confirm password</label><input id="confirm-password" className="input" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/><button className="btn btn-primary w-full" disabled={busy}>{busy?'Updating…':'Update password'}</button></form>}
  </AuthLayout>;
}
