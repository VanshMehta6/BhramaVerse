import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import { put, del, errorMessage } from '../services/api';

const INTERESTS = [['spiritual', 'Spiritual knowledge'], ['cosmic', 'Cosmic science'], ['human', 'Human understanding']];

export default function Account() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: user.name, bio: user.bio || '', interests: user.interests || [], meditationMinutes: user.preferences?.meditationMinutes || 10, personalization: user.preferences?.personalization !== false });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [del1, setDel1] = useState({ password: '', confirm: '' });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await updateProfile({ name: profile.name, bio: profile.bio, interests: profile.interests, preferences: { meditationMinutes: Number(profile.meditationMinutes), personalization: profile.personalization } });
      toast.success('Profile saved');
    } catch (err) { toast.error(errorMessage(err)); }
    setSaving(false);
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await put('/auth/password', pw); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '' }); } catch (err) { toast.error(errorMessage(err)); }
  };
  const doDelete = async () => {
    try {
      await del('/auth/me', { password: del1.password });
      toast.success('Your account and data were deleted');
      window.location.assign('/');
    } catch (err) { toast.error(errorMessage(err)); setConfirmOpen(false); }
  };
  const toggleInterest = (k) => setProfile((p) => ({ ...p, interests: p.interests.includes(k) ? p.interests.filter((x) => x !== k) : [...p.interests, k] }));

  return (
    <div className="page max-w-3xl">
      <h1 className="page-title">Account</h1>
      <section className="panel p-5 mb-6"><h2 className="font-semibold text-white mb-2">Account information</h2>
        <dl className="grid sm:grid-cols-2 gap-2 text-sm"><div><dt className="text-gray-400">Email</dt><dd className="text-white">{user.email}</dd></div><div><dt className="text-gray-400">Role</dt><dd className="text-white">{user.role}</dd></div><div><dt className="text-gray-400">Member since</dt><dd className="text-white">{new Date(user.createdAt).toLocaleDateString()}</dd></div></dl>
        <div className="flex gap-2 mt-4"><Link to="/dashboard" className="btn btn-ghost">Back to dashboard</Link><button className="btn btn-ghost" onClick={async () => { await logout(); navigate('/'); }}>Log out</button></div></section>

      <form onSubmit={saveProfile} className="panel p-5 mb-6 space-y-3"><h2 className="font-semibold text-white">Profile and preferences</h2>
        <div><label className="label" htmlFor="an">Display name</label><input id="an" className="input" minLength={2} maxLength={50} required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
        <div><label className="label" htmlFor="ab">Biography</label><textarea id="ab" className="input" maxLength={300} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} /><p className="text-xs text-gray-500 text-right">{profile.bio.length}/300</p></div>
        <fieldset><legend className="label">Interests</legend><div className="flex gap-4 flex-wrap">{INTERESTS.map(([k, v]) => <label key={k} className="flex items-center gap-2 text-gray-200 text-sm"><input type="checkbox" checked={profile.interests.includes(k)} onChange={() => toggleInterest(k)} />{v}</label>)}</div></fieldset>
        <div><label className="label" htmlFor="am">Default meditation length (minutes)</label><input id="am" type="number" min="1" max="180" className="input w-32" value={profile.meditationMinutes} onChange={(e) => setProfile({ ...profile, meditationMinutes: e.target.value })} /></div>
        <label className="flex items-start gap-2 text-sm text-gray-200"><input type="checkbox" className="mt-1" checked={profile.personalization} onChange={(e) => setProfile({ ...profile, personalization: e.target.checked })} /><span>Show suggested topics (uses only your interests, favorites and viewed topics)</span></label>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></form>

      <form onSubmit={savePw} className="panel p-5 mb-6 space-y-3"><h2 className="font-semibold text-white">Change password</h2>
        <div><label className="label" htmlFor="cp">Current password</label><input id="cp" type="password" autoComplete="current-password" className="input" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
        <div><label className="label" htmlFor="np">New password (8+ characters, a letter and a number)</label><input id="np" type="password" autoComplete="new-password" minLength={8} className="input" required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
        <button className="btn btn-primary">Change password</button></form>

      <section className="panel p-5 border-red-500/30">
        <h2 className="font-semibold text-red-300">Delete account</h2>
        <p className="text-sm text-gray-300 mt-2">This permanently deletes your account and your reflections, meditation sessions, quiz attempts, favorites and learning progress. Feedback you submitted is kept but anonymised. Administrator audit records are never deleted. This cannot be undone.</p>
        <form onSubmit={(e) => { e.preventDefault(); setConfirmOpen(true); }} className="mt-3 space-y-3">
          <div><label className="label" htmlFor="dp">Enter your password</label><input id="dp" type="password" autoComplete="current-password" className="input" required value={del1.password} onChange={(e) => setDel1({ ...del1, password: e.target.value })} /></div>
          <div><label className="label" htmlFor="dc">Type DELETE to confirm</label><input id="dc" className="input" value={del1.confirm} onChange={(e) => setDel1({ ...del1, confirm: e.target.value })} /></div>
          <button className="btn btn-danger" disabled={del1.confirm !== 'DELETE' || !del1.password}>Delete my account</button>
        </form>
      </section>
      <ConfirmDialog open={confirmOpen} title="Delete your account?" message="All your data will be permanently removed." confirmText="Delete permanently" onConfirm={doDelete} onCancel={() => setConfirmOpen(false)} />
    </div>
  );
}
