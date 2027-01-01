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
  program: '',
  location: 'Bububu, Zanzibar, Tanzania',
  description: '',
  start_date: '',
  expected_completion_date: '',
  project_status: 'planned',
  progress_percentage: 0,
  progress_notes: '',
  achievements: '',
  image_url: '',
  is_featured: false,
  is_important: true,
};

export default function ProjectsManagerPage() {
  const [items, setItems] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/cms/admin/projects/'), api.get('/cms/admin/programs/')])
      .then(([pRes, prRes]) => {
        setItems(pRes.data?.results || pRes.data || []);
        setPrograms(prRes.data?.results || prRes.data || []);
      })
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY, program: programs[0]?.id || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      title: row.title || '',
      program: row.program || '',
      location: row.location || '',
      description: row.description || '',
      start_date: row.start_date || '',
      expected_completion_date: row.expected_completion_date || '',
      project_status: row.project_status || 'planned',
      progress_percentage: row.progress_percentage ?? 0,
      progress_notes: row.progress_notes || '',
      achievements: row.achievements || '',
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
        if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (imageFile) fd.append('image', imageFile);

      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.patch(`/cms/admin/projects/${editing.id}/`, fd, cfg);
        setBanner({ type: 'success', text: `Project "${form.title}" updated successfully!` });
      } else {
        await api.post('/cms/admin/projects/', fd, cfg);
        setBanner({ type: 'success', text: `Project "${form.title}" added successfully!` });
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
      await api.post(`/cms/admin/projects/${row.id}/${act}/`, {});
      setBanner({ type: 'success', text: `Action "${act}" completed for "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete project "${row.title}"?`)) return;
    try {
      await api.delete(`/cms/admin/projects/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted project "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (r) => (
        <div>
          <p className="font-semibold text-forest-950">{r.title}</p>
          <p className="text-xs text-slate-500">{r.program_title} • {r.location}</p>
        </div>
      ),
    },
    {
      key: 'project_status',
      label: 'Progress',
      render: (r) => (
        <div className="space-y-1">
          <StatusBadge status={r.project_status} label={r.project_status_display} />
          <p className="text-xs text-slate-600">{r.progress_percentage}% complete</p>
        </div>
      ),
    },
    {
      key: 'approval',
      label: 'Publish / Approval',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Published' : 'Unpublished'} />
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
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Projects Management</h1>
          <p className="text-sm text-slate-600">Register projects, assign them to programs, and update progress and verified achievements.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No projects created yet." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Project' : 'Register New Project'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Project Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Program *</label>
              <select required className="input-field" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}>
                <option value="">Select Program</option>
                {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
              <input required className="input-field" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Project Status</label>
              <select className="input-field" value={form.project_status} onChange={(e) => setForm({ ...form, project_status: e.target.value })}>
                <option value="planned">Planned</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Start Date</label>
              <input type="date" className="input-field" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Expected Completion Date</label>
              <input type="date" className="input-field" value={form.expected_completion_date} onChange={(e) => setForm({ ...form, expected_completion_date: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Progress Percentage ({form.progress_percentage}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.progress_percentage}
              onChange={(e) => setForm({ ...form, progress_percentage: Number(e.target.value) })}
              className="w-full accent-forest-700"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description *</label>
            <textarea required rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Progress Notes</label>
            <textarea rows={2} className="input-field" value={form.progress_notes} onChange={(e) => setForm({ ...form, progress_notes: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Verified Achievements (leave blank if none yet)</label>
            <textarea rows={2} className="input-field" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField label="Project Image" accept="image/*" file={imageFile} onChange={setImageFile} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Or Image URL</label>
              <input type="url" placeholder="https://..." className="input-field" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Feature on Homepage
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_important} onChange={(e) => setForm({ ...form, is_important: e.target.checked })} />
              Important (requires Super Admin approval)
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Project'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
