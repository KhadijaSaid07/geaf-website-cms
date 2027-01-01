import React, { useEffect, useState } from 'react';
import { Edit2, Globe, Plus, Send, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

const EMPTY_PAGE = {
  slug: '',
  title: '',
  subtitle: '',
  hero_image_url: '',
  summary: '',
  sectionsText: '{}',
  is_important: false,
};

export default function PagesManagerPage() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PAGE);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const loadPages = () => {
    setLoading(true);
    api
      .get('/cms/admin/pages/')
      .then((res) => setPages(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPages();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_PAGE);
    setModalOpen(true);
  };

  const openEdit = (page) => {
    setEditing(page);
    setForm({
      slug: page.slug || '',
      title: page.title || '',
      subtitle: page.subtitle || '',
      hero_image_url: page.hero_image_url || '',
      summary: page.summary || '',
      sectionsText: JSON.stringify(page.sections || {}, null, 2),
      is_important: Boolean(page.is_important),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    let parsedSections = {};
    try {
      parsedSections = JSON.parse(form.sectionsText || '{}');
    } catch {
      setBanner({ type: 'error', text: 'Sections JSON is invalid. Please check syntax.' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim(),
        title: form.title,
        subtitle: form.subtitle,
        hero_image_url: form.hero_image_url,
        summary: form.summary,
        sections: parsedSections,
        is_important: form.is_important,
      };
      if (editing) {
        await api.patch(`/cms/admin/pages/${editing.id}/`, payload);
        setBanner({ type: 'success', text: `Updated page "${form.title}".` });
      } else {
        await api.post('/cms/admin/pages/', payload);
        setBanner({ type: 'success', text: `Created page "${form.title}".` });
      }
      setModalOpen(false);
      loadPages();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (page, actionName) => {
    try {
      await api.post(`/cms/admin/pages/${page.id}/${actionName}/`, {});
      setBanner({ type: 'success', text: `Action "${actionName}" completed for "${page.title}".` });
      loadPages();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (page) => {
    if (!window.confirm(`Delete website page "${page.title}"?`)) return;
    try {
      await api.delete(`/cms/admin/pages/${page.id}/`);
      setBanner({ type: 'success', text: `Deleted page "${page.title}".` });
      loadPages();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    { key: 'slug', label: 'Page Slug', render: (r) => <code className="rounded bg-slate-100 px-2 py-0.5 text-xs">{r.slug}</code> },
    { key: 'title', label: 'Title', render: (r) => <span className="font-semibold text-forest-950">{r.title}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={r.is_published ? 'published' : 'draft'} label={r.is_published ? 'Published' : 'Unpublished'} />
          <StatusBadge status={r.approval_status} />
        </div>
      ),
    },
    { key: 'updated_at', label: 'Last Updated', render: (r) => new Date(r.updated_at).toLocaleDateString() },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => openEdit(r)} className="btn-secondary px-2.5 py-1 text-xs">
            <Edit2 className="h-3.5 w-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => handleAction(r, r.is_published ? 'unpublish' : 'publish')}
            className="btn-secondary px-2.5 py-1 text-xs"
          >
            <Globe className="h-3.5 w-3.5" /> {r.is_published ? 'Unpublish' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={() => handleAction(r, 'submit-approval')}
            className="btn-secondary px-2.5 py-1 text-xs"
          >
            <Send className="h-3.5 w-3.5" /> Approval
          </button>
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700"
            title="Delete page"
          >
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
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Website Pages</h1>
          <p className="text-sm text-slate-600">
            Create, edit, publish, and manage public website pages including Home and About Us.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> New Page
        </button>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      <DataTable columns={columns} data={pages} loading={loading} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Page: ${editing.title}` : 'Create New Page'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Page Slug *</label>
              <input
                required
                disabled={Boolean(editing)}
                placeholder="e.g. home, about, impact"
                className="input-field"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subtitle</label>
            <input className="input-field" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Hero Image URL</label>
            <input type="url" className="input-field" value={form.hero_image_url} onChange={(e) => setForm({ ...form, hero_image_url: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Summary</label>
            <textarea rows={2} className="input-field" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Page Sections (JSON: mission, vision, background, core_values, objectives, leadership)
            </label>
            <textarea
              rows={9}
              className="input-field font-mono text-xs"
              value={form.sectionsText}
              onChange={(e) => setForm({ ...form, sectionsText: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.is_important}
              onChange={(e) => setForm({ ...form, is_important: e.target.checked })}
            />
            Mark as Important (requires Super Administrator approval before publishing)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Page'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
