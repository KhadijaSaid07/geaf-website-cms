import React, { useEffect, useState } from 'react';
import { Check, Eye, MessageSquare, Plus, Search, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

export default function MessagesPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [statusVal, setStatusVal] = useState('pending');
  const [internalComments, setInternalComments] = useState('');
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    category: 'general_inquiry',
    subject: '',
    message: '',
  });

  const load = () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;
    api
      .get('/communications/admin/messages/', { params })
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, category]);

  const openMessage = async (row) => {
    setSelected(row);
    setStatusVal(row.status);
    setInternalComments(row.internal_comments || '');
    if (!row.is_read) {
      try {
        await api.post(`/communications/admin/messages/${row.id}/mark-read/`);
        load();
      } catch {
        // Ignore non-critical mark-read error
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post(`/communications/admin/messages/${selected.id}/update-status/`, {
        status: statusVal,
        internal_comments: internalComments,
        comment: 'Updated contact message status.',
      });
      setSelected(res.data.item);
      setBanner({ type: 'success', text: `Updated message ${selected.reference_number}.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/communications/admin/messages/', createForm);
      setBanner({ type: 'success', text: `Contact message added successfully! Reference: ${res.data.reference_number}` });
      setCreateOpen(false);
      setCreateForm({ full_name: '', email: '', phone: '', category: 'general_inquiry', subject: '', message: '' });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete message ${row.reference_number}?`)) return;
    try {
      await api.delete(`/communications/admin/messages/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted message ${row.reference_number}.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'reference_number',
      label: 'Ref #',
      render: (r) => (
        <div className="flex items-center gap-2">
          {!r.is_read && <span className="h-2 w-2 rounded-full bg-red-500" title="Unread" />}
          <span className="font-mono text-xs font-bold text-forest-900">{r.reference_number}</span>
        </div>
      ),
    },
    {
      key: 'sender',
      label: 'Sender',
      render: (r) => (
        <div>
          <p className={`${r.is_read ? 'font-medium' : 'font-bold'} text-forest-950`}>{r.full_name}</p>
          <p className="text-xs text-slate-500">{r.email}</p>
        </div>
      ),
    },
    { key: 'category_display', label: 'Category' },
    { key: 'subject', label: 'Subject' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} label={r.status_display} /> },
    {
      key: 'actions',
      label: 'Action',
      render: (r) => (
        <div className="flex gap-1.5">
          <button type="button" onClick={() => openMessage(r)} className="btn-secondary px-3 py-1.5 text-xs">
            <Eye className="h-3.5 w-3.5" /> Read
          </button>
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="rounded-lg border border-red-200 px-2 py-1.5 text-xs text-red-700"
            title="Delete message"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-950 to-forest-900 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-solar-300">
            <MessageSquare className="h-4 w-4" /> Communications Inbox
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold">Contact Messages</h1>
          <p className="mt-1 text-sm text-forest-100/90">Review, record, update, and respond to all inquiries submitted via Contact Us.</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-accent rounded-full px-6 py-2.5">
          <Plus className="h-4 w-4" /> Add Contact Message
        </button>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search messages..." className="input-field pl-9" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field sm:w-56">
          <option value="">All Categories</option>
          <option value="general_inquiry">General Inquiry</option>
          <option value="partnership_opportunities">Partnership Opportunities</option>
          <option value="volunteering">Volunteering</option>
          <option value="membership">Membership</option>
          <option value="project_support">Project Support</option>
          <option value="donations">Donations</option>
          <option value="other">Other</option>
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No contact messages received yet." />

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Contact Message">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input required className="input-field" value={createForm.full_name} onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input required type="email" className="input-field" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
              <input className="input-field" value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
              <select className="input-field" value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}>
                <option value="general_inquiry">General Inquiry</option>
                <option value="partnership_opportunities">Partnership Opportunities</option>
                <option value="volunteering">Volunteering</option>
                <option value="membership">Membership</option>
                <option value="project_support">Project Support</option>
                <option value="donations">Donations</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subject *</label>
            <input required className="input-field" value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
            <textarea required rows={4} className="input-field" value={createForm.message} onChange={(e) => setCreateForm({ ...createForm, message: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Message'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={`Message ${selected?.reference_number || ''}`}>
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4 text-sm space-y-1.5">
              <p><strong>From:</strong> {selected.full_name} ({selected.email}) {selected.phone ? `• ${selected.phone}` : ''}</p>
              <p><strong>Category:</strong> {selected.category_display}</p>
              <p><strong>Subject:</strong> {selected.subject}</p>
              <p className="pt-2 whitespace-pre-line text-slate-700">{selected.message}</p>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                <select className="input-field" value={statusVal} onChange={(e) => setStatusVal(e.target.value)}>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved / Resolved</option>
                  <option value="more_info_required">More Information Required</option>
                  <option value="rejected">Closed / Rejected</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Internal Follow-up Notes</label>
                <textarea rows={3} className="input-field" value={internalComments} onChange={(e) => setInternalComments(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-secondary">Close</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  <Check className="h-4 w-4" /> {saving ? 'Saving...' : 'Update Message'}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
