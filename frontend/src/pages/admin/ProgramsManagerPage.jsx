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
  summary: '',
  description: '',
  objectivesText: '',
  activitiesText: '',
  image_url: '',
  display_order: 0,
  is_featured: true,
  is_important: false,
};

export default function ProgramsManagerPage() {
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
      .get('/cms/admin/programs/')
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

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
      summary: row.summary || '',
      description: row.description || '',
      objectivesText: (row.objectives || []).join('\n'),
      activitiesText: (row.activities || []).join('\n'),
      image_url: row.image_url || '',
      display_order: row.display_order || 0,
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
      fd.append('title', form.title);
      fd.append('summary', form.summary);
      fd.append('description', form.description);
      fd.append('objectives', JSON.stringify(form.objectivesText.split('\n').map((s) => s.trim()).filter(Boolean)));
      fd.append('activities', JSON.stringify(form.activitiesText.split('\n').map((s) => s.trim()).filter(Boolean)));
      fd.append('image_url', form.image_url);
      fd.append('display_order', String(form.display_order));
      fd.append('is_featured', String(form.is_featured));
      fd.append('is_important', String(form.is_important));
      if (imageFile) fd.append('image', imageFile);

      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.patch(`/cms/admin/programs/${editing.id}/`, fd, cfg);
        setBanner({ type: 'success', text: `Program "${form.title}" updated successfully!` });
      } else {
        await api.post('/cms/admin/programs/', fd, cfg);
        setBanner({ type: 'success', text: `Program "${form.title}" added successfully!` });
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
      await api.post(`/cms/admin/programs/${row.id}/${act}/`, {});
      setBanner({ type: 'success', text: `Updated "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete program "${row.title}"?`)) return;
    try {
      await api.delete(`/cms/admin/programs/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted program "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    { key: 'title', label: 'Program', render: (r) => <span className="font-semibold text-forest-950">{r.title}</span> },
    { key: 'projects_count', label: 'Projects' },
    {
      key: 'status',
      label: 'Publication / Approval',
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
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Programs Management</h1>
          <p className="text-sm text-slate-600">Create, edit, and publish GEAF program areas.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Program
        </button>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Program' : 'New Program'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Program Title *</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Short Summary</label>
            <textarea rows={2} className="input-field" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Description *</label>
            <textarea required rows={4} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Objectives (one per line)</label>
              <textarea rows={4} className="input-field" value={form.objectivesText} onChange={(e) => setForm({ ...form, objectivesText: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Activities (one per line)</label>
              <textarea rows={4} className="input-field" value={form.activitiesText} onChange={(e) => setForm({ ...form, activitiesText: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField label="Program Image" accept="image/*" file={imageFile} onChange={setImageFile} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Or Image URL</label>
              <input type="url" placeholder="https://..." className="input-field" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured on Homepage
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_important} onChange={(e) => setForm({ ...form, is_important: e.target.checked })} />
              Important (requires Super Admin approval)
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Program'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
