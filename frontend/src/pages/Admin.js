import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../hooks/useFetch';
import AsyncState from '../components/Common/AsyncState';
import Pagination from '../components/Common/Pagination';
import ConfirmDialog from '../components/Common/ConfirmDialog';
import ResourceForm from '../components/Admin/ResourceForm';
import { RESOURCES } from '../components/Admin/adminConfig';
import { useAuth } from '../context/AuthContext';
import { post, put, patch, del, errorMessage } from '../services/api';

const TABS = ['Statistics', 'Content', 'Users', 'Feedback', 'Activity log'];

const Stats = () => { const { data, loading, error, reload } = useFetch('/admin/stats'); return (
  <AsyncState loading={loading} error={error} onRetry={reload}>{data && <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Object.entries(data).map(([k, v]) => <div key={k} className="panel p-4 text-center"><div className="text-2xl font-bold text-white">{v}</div><div className="text-xs text-gray-400">{k}</div></div>)}</div>}</AsyncState>); };

const Content = () => {
  const [res, setRes] = useState('chakras');
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const cfg = RESOURCES[res];
  const [verif, setVerif] = useState('');
  const { data, meta, loading, error, reload } = useFetch(`/admin/content/${res}`, { page, limit: 10, q: q || undefined, verification: res === 'sources' && verif ? verif : undefined });
  const [editor, setEditor] = useState(null); // { item|null }
  const [serverErrors, setServerErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const hasStatus = cfg.fields.some((f) => f.name === 'isPublished' || f.name === 'isActive');
  const verify = async (it, verified) => {
    const notes = verified ? window.prompt('Describe the exact content claims checked, their page/verse/section locators, and how the source supports them. Bibliographic metadata alone is not enough.', it.verificationNotes || '') : '';
    if (verified && notes === null) return;
    try { await patch(`/admin/sources/${it._id}/verify`, { verified, notes: notes || '' }); toast.success(verified ? 'Marked verified' : 'Marked needs review'); reload(); } catch (e) { toast.error(errorMessage(e)); }
  };
  const canArchive = cfg.fields.some((f) => f.name === 'isArchived');
  const toggleArchive = async (it) => { try { await put(`/admin/content/${res}/${it._id}`, { isArchived: !it.isArchived }); toast.success(it.isArchived ? 'Restored' : 'Archived'); reload(); } catch (e) { toast.error(errorMessage(e)); } };
  const statusKey = cfg.fields.some((f) => f.name === 'isActive') ? 'isActive' : 'isPublished';

  const save = async (body) => {
    setSaving(true);
    try {
      if (editor.item) await put(`/admin/content/${res}/${editor.item._id}`, body); else await post(`/admin/content/${res}`, body);
      toast.success(editor.item ? 'Changes saved' : 'Created'); setEditor(null); setServerErrors([]); reload();
    } catch (e) { setServerErrors(e.response?.data?.errors || [{ field: 'form', message: errorMessage(e) }]); toast.error(errorMessage(e)); }
    setSaving(false);
  };
  const togglePublish = async (it) => {
    try { await put(`/admin/content/${res}/${it._id}`, { [statusKey]: it[statusKey] === false }); toast.success('Status updated'); reload(); } catch (e) { toast.error(errorMessage(e)); }
  };
  const confirmDelete = async () => { try { await del(`/admin/content/${res}/${toDelete}`); toast.success('Deleted'); reload(); } catch (e) { toast.error(errorMessage(e)); } setToDelete(null); };

  return (<>
    <div className="flex flex-wrap gap-3 mb-4 items-end">
      <div><label className="label" htmlFor="ar">Content type</label><select id="ar" className="input" value={res} onChange={(e) => { setRes(e.target.value); setPage(1); setEditor(null); setQ(''); }}>{Object.entries(RESOURCES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
      <div><label className="label" htmlFor="aq">Search</label><input id="aq" className="input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
      {res === 'sources' && <div><label className="label" htmlFor="av">Verification</label><select id="av" className="input" value={verif} onChange={(e) => { setVerif(e.target.value); setPage(1); }}><option value="">All</option><option value="needs-review">Needs review</option><option value="verified">Verified</option></select></div>}
      <button className="btn btn-primary" onClick={() => { setServerErrors([]); setEditor({ item: null }); }}>New {cfg.singular}</button>
    </div>
    {editor && <ResourceForm key={editor.item?._id || 'new' + res} resource={res} item={editor.item} saving={saving} serverErrors={serverErrors} onSubmit={save} onCancel={() => { setEditor(null); setServerErrors([]); }} />}
    <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No records." onRetry={reload}>
      <ul className="space-y-2">{data?.map((it) => <li key={it._id} className="panel p-3 flex justify-between gap-3 items-center flex-wrap"><span className="text-gray-100 text-sm line-clamp-2 flex-1 min-w-[200px]">{it[cfg.title]} {hasStatus && it[statusKey] === false && <em className="text-amber-300">(draft)</em>} {it.isArchived && <em className="text-gray-400">(archived)</em>} {res === 'sources' && <><em className={it.verification === 'verified' ? 'text-emerald-300' : 'text-amber-300'}>({it.verification === 'verified' ? 'claims reviewed' : 'claims need review'})</em> <em className={it.bibliographicVerification === 'verified' ? 'text-sky-300' : 'text-amber-200'}>({it.bibliographicVerification === 'verified' ? 'bibliography checked' : 'bibliography needs review'})</em></>}</span>
        <span className="text-xs text-gray-500 w-full sm:w-auto">Updated {new Date(it.updatedAt).toLocaleString()}</span>
        <span className="flex gap-2 shrink-0 flex-wrap">{res === 'sources' && <button className="btn btn-ghost" onClick={() => verify(it, it.verification !== 'verified')}>{it.verification === 'verified' ? 'Withdraw claim review' : 'Mark claims reviewed'}</button>}{canArchive && <button className="btn btn-ghost" onClick={() => toggleArchive(it)}>{it.isArchived ? 'Restore' : 'Archive'}</button>}{hasStatus && <button className="btn btn-ghost" onClick={() => togglePublish(it)}>{it[statusKey] === false ? 'Publish' : 'Unpublish'}</button>}<button className="btn btn-ghost" onClick={() => { setServerErrors([]); setEditor({ item: it }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button><button className="btn btn-ghost text-red-300" onClick={() => setToDelete(it._id)}>Delete</button></span></li>)}</ul>
      <Pagination meta={meta} onPage={setPage} />
    </AsyncState>
    <ConfirmDialog open={!!toDelete} message="This record will be permanently deleted. This cannot be undone." onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
  </>);
};

const Users = () => {
  const { user: me } = useAuth();
  const [page, setPage] = useState(1); const [q, setQ] = useState('');
  const { data, meta, loading, error, reload } = useFetch('/admin/users', { page, limit: 15, q: q || undefined });
  const [toDelete, setToDelete] = useState(null);
  const update = async (u, body) => { try { await patch(`/admin/users/${u._id}`, body); toast.success('Updated'); reload(); } catch (e) { toast.error(errorMessage(e)); } };
  const remove = async () => { try { await del(`/admin/users/${toDelete}`); toast.success('User and their data deleted'); reload(); } catch (e) { toast.error(errorMessage(e)); } setToDelete(null); };
  return (<>
    <input aria-label="Search users" className="input max-w-xs mb-3" placeholder="Search name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
    <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No users found." onRetry={reload}>
      <div className="overflow-x-auto"><table className="w-full text-sm text-left text-gray-200"><thead className="text-gray-400"><tr><th className="p-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{data?.map((u) => { const self = u._id === me.id; return (<tr key={u._id} className="border-t border-purple-500/20"><td className="p-2">{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.isActive ? 'active' : 'disabled'}</td>
          <td className="space-x-2 whitespace-nowrap">{!self && <><button className="btn btn-ghost" onClick={() => update(u, { role: u.role === 'admin' ? 'user' : 'admin' })}>{u.role === 'admin' ? 'Make user' : 'Make admin'}</button><button className="btn btn-ghost" onClick={() => update(u, { isActive: !u.isActive })}>{u.isActive ? 'Disable' : 'Enable'}</button><button className="btn btn-ghost text-red-300" onClick={() => setToDelete(u._id)}>Delete</button></>}{self && <span className="text-gray-500">(you)</span>}</td></tr>); })}</tbody></table></div>
      <Pagination meta={meta} onPage={setPage} />
    </AsyncState>
    <ConfirmDialog open={!!toDelete} message="This permanently deletes the user and all their reflections, sessions, quiz attempts and favorites." onConfirm={remove} onCancel={() => setToDelete(null)} />
  </>);
};

const FeedbackTab = () => {
  const [page, setPage] = useState(1); const [status, setStatus] = useState('');
  const { data, meta, loading, error, reload } = useFetch('/admin/feedback', { page, limit: 10, status: status || undefined });
  const [reply, setReply] = useState({});
  const update = async (f, body) => { try { await patch(`/admin/feedback/${f._id}`, body); toast.success('Updated'); reload(); } catch (e) { toast.error(errorMessage(e)); } };
  return (<>
    <select aria-label="Filter by status" className="input max-w-[180px] mb-3" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="open">Open</option><option value="in-review">In review</option><option value="resolved">Resolved</option></select>
    <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No feedback." onRetry={reload}>
      <ul className="space-y-3">{data?.map((f) => <li key={f._id} className="panel p-4"><div className="flex justify-between text-xs text-gray-400"><span>{f.type} · {f.name || 'anonymous'} {f.email && `· ${f.email}`}</span><span>{new Date(f.createdAt).toLocaleString()}</span></div>
        <p className="text-gray-100 mt-1">{f.message}</p>{f.rating && <p className="text-xs text-amber-300">Rating {f.rating}/5</p>}{f.adminResponse && <p className="text-sm text-emerald-300 mt-1">Response: {f.adminResponse}</p>}
        <div className="flex flex-wrap gap-2 mt-2 items-center"><select aria-label="Status" className="input max-w-[140px]" value={f.status} onChange={(e) => update(f, { status: e.target.value })}><option>open</option><option>in-review</option><option>resolved</option></select>
          <input aria-label="Admin response" className="input flex-1 min-w-[160px]" placeholder="Write a response" value={reply[f._id] || ''} onChange={(e) => setReply({ ...reply, [f._id]: e.target.value })} /><button className="btn btn-primary" disabled={!reply[f._id]} onClick={() => { update(f, { adminResponse: reply[f._id] }); setReply({ ...reply, [f._id]: '' }); }}>Save response</button></div></li>)}</ul>
      <Pagination meta={meta} onPage={setPage} />
    </AsyncState></>);
};

const Logs = () => { const [page, setPage] = useState(1); const { data, meta, loading, error, reload } = useFetch('/admin/logs', { page, limit: 20 }); return (
  <AsyncState loading={loading} error={error} empty={!loading && data?.length === 0} emptyText="No admin activity yet." onRetry={reload}>
    <ul className="text-sm text-gray-200 space-y-1">{data?.map((l) => <li key={l._id}>{new Date(l.createdAt).toLocaleString()} · {l.admin?.name || 'admin'} · {l.action} {l.targetType}{l.summary && ` · ${l.summary}`}</li>)}</ul><Pagination meta={meta} onPage={setPage} /></AsyncState>); };

export default function Admin() {
  const [tab, setTab] = useState(TABS[0]);
  const view = useMemo(() => ({ Statistics: <Stats />, Content: <Content />, Users: <Users />, Feedback: <FeedbackTab />, 'Activity log': <Logs /> }[tab]), [tab]);
  return (
    <div className="page">
      <h1 className="page-title">Admin Dashboard</h1>
      <p className="text-gray-400 mb-4 text-sm">Every action here is validated and authorized again by the backend.</p>
      <div className="flex gap-2 flex-wrap mb-6" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`btn ${tab === t ? 'btn-primary' : 'btn-ghost'}`}>{t}</button>)}</div>
      {view}
    </div>
  );
}
