import React, { useEffect, useState } from 'react';
import { Edit2, Globe, Plus, Send, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import FileUploadField from '../../components/common/FileUploadField';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

const EMPTY = {
  title: '',
  location: 'Bububu, Zanzibar, Tanzania',
  start_datetime: '',
  end_datetime: '',
  description: '',
  registration_info: '',
  image_url: '',
  is_featured: false,
  is_important: false,
};

export default function EventsManagerPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get('/cms/admin/events/')
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const toLocalInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      title: row.title || '',
      location: row.location || '',
      start_datetime: toLocalInput(row.start_datetime),
      end_datetime: toLocalInput(row.end_datetime),
      description: row.description || '',
      registration_info: row.registration_info || '',
      image_url: row.image_url || '',
      is_featured: Boolean(row.is_featured),
      is_important: Boolean(row.is_important),
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          if ((k === 'start_datetime' || k === 'end_datetime') && typeof v === 'string') {
            fd.append(k, new Date(v).toISOString());
          } else {
            fd.append(k, String(v));
          }
        }
      });
      if (imageFile) fd.append('image', imageFile);
      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.patch(`/cms/admin/events/${editing.id}/`, fd, cfg);
        setBanner({ type: 'success', text: `Event "${form.title}" updated successfully!` });
      } else {
        await api.post('/cms/admin/events/', fd, cfg);
        setBanner({ type: 'success', text: `Event "${form.title}" added successfully!` });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const runAction = async (row, act) => {
    try {
      await api.post(`/cms/admin/events/${row.id}/${act}/`, {});
      setBanner({ type: 'success', text: `Action "${act}" completed for "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete event "${row.title}"?`)) return;
    try {
      await api.delete(`/cms/admin/events/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted event "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Event',
      render: (r) => (
        <div>
          <p className="font-semibold text-forest-950">{r.title}</p>
          <p className="text-xs text-slate-500">{r.location}</p>
        </div>
      ),
    },
    { key: 'start_datetime', label: 'Start Date', render: (r) => new Date(r.start_datetime).toLocaleString() },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Published' : 'Draft'} />
          <StatusBadge status={r.approval_status} />
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => openEdit(r)} className="btn-secondary px-2.5 py-1 text-xs">
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </button>
          <button type="button" onClick={() => runAction(r, r.is_published ? 'unpublish' : 'publish')} className="btn-secondary px-2.5 py-1 text-xs">
            <Globe className="h-3.5 w-3.5" /> {r.is_published ? 'Unpublish' : 'Publish'}
          </button>
          <button type="button" onClick={() => runAction(r, 'submit-approval')} className="btn-secondary px-2.5 py-1 text-xs">
            <Send className="h-3.5 w-3.5" /> Approval
          </button>
          <button type="button" onClick={() => handleDelete(r)} className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Events Management</h1>
          <p className="text-sm text-slate-600">Create and publish upcoming and past GEAF events.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> New Event
        </button>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No events scheduled yet." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Event' : 'Create Event'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Event Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
              <input required className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Start Date & Time *</label>
              <input required type="datetime-local" className="input-field" value={form.start_datetime} onChange={(e) => setForm({ ...form, start_datetime: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">End Date & Time</label>
              <input type="datetime-local" className="input-field" value={form.end_datetime} onChange={(e) => setForm({ ...form, end_datetime: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description *</label>
            <textarea required rows={4} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Participation / Registration Info</label>
            <textarea rows={2} className="input-field" value={form.registration_info} onChange={(e) => setForm({ ...form, registration_info: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField label="Event Banner Image" accept="image/*" file={imageFile} onChange={setImageFile} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Or Image URL</label>
              <input type="url" placeholder="https://..." className="input-field" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={form.is_important} onChange={(e) => setForm({ ...form, is_important: e.target.checked })} />
            Important (requires Super Admin approval)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Event'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
