import React, { useEffect, useState } from 'react';
import { Edit2, Globe, Newspaper, Plus, Search, Send, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import FileUploadField from '../../components/common/FileUploadField';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

const EMPTY = {
  title: '',
  category: 'news',
  excerpt: '',
  content: '',
  publication_date: new Date().toISOString().slice(0, 10),
  image_url: '',
  is_featured: false,
  is_important: false,
};

export default function NewsManagerPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (categoryFilter) params.category = categoryFilter;
    api
      .get('/cms/admin/news/', { params })
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search, categoryFilter]);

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
      category: row.category || 'news',
      excerpt: row.excerpt || '',
      content: row.content || '',
      publication_date: row.publication_date || '',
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
        await api.patch(`/cms/admin/news/${editing.id}/`, fd, cfg);
        setBanner({ type: 'success', text: `News article "${form.title}" updated successfully!` });
      } else {
        await api.post('/cms/admin/news/', fd, cfg);
        setBanner({ type: 'success', text: `News article "${form.title}" added successfully!` });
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
      await api.post(`/cms/admin/news/${row.id}/${act}/`, {});
      setBanner({ type: 'success', text: `Action "${act}" completed successfully for "${row.title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete "${row.title}"?`)) return;
    try {
      await api.delete(`/cms/admin/news/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted "${row.title}" successfully.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Article',
      render: (r) => (
        <div className="flex items-center gap-3">
          {r.resolved_image ? (
            <img src={r.resolved_image} alt={r.title} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
              <Newspaper className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-forest-950">{r.title}</p>
            <p className="text-xs text-slate-500">{r.category_display} - {r.publication_date || 'No date'}</p>
          </div>
        </div>
      ),
    },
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
          <button type="button" onClick={() => handleDelete(r)} className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-950 to-forest-900 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-solar-300">
            <Newspaper className="h-4 w-4" /> Editorial Publishing
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold">News & Updates</h1>
          <p className="mt-1 text-sm text-forest-100/90">
            Create, edit, submit for approval, and publish official GEAF news stories and announcements.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-accent rounded-full px-6 py-2.5">
          <Plus className="h-4 w-4" /> Add News Article
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles by title or content..." className="input-field rounded-full pl-10" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field rounded-full sm:w-52">
          <option value="">All Categories</option>
          <option value="news">News</option>
          <option value="announcement">Announcement</option>
          <option value="update">Community Update</option>
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No news articles yet. Click Add News Article to publish your first update." />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Article' : 'Add News Article'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="news">News</option>
                <option value="announcement">Announcement</option>
                <option value="update">Community Update</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Publication Date</label>
            <input type="date" className="input-field" value={form.publication_date} onChange={(e) => setForm({ ...form, publication_date: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Short Excerpt</label>
            <textarea rows={2} className="input-field" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Content *</label>
            <textarea required rows={5} className="input-field" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField label="Cover Image" accept="image/*" file={imageFile} onChange={setImageFile} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Or Image URL</label>
              <input type="url" placeholder="https://..." className="input-field" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_important} onChange={(e) => setForm({ ...form, is_important: e.target.checked })} />
              Important (requires Super Admin approval)
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Article'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
