import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, Trash2, UserX } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

export default function NewsletterAdminPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (activeFilter !== '') params.is_active = activeFilter;
    api
      .get('/communications/admin/newsletter/', { params })
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, activeFilter]);

  const toggleSub = async (row) => {
    const endpoint = row.is_active ? 'unsubscribe' : 'reactivate';
    try {
      await api.post(`/communications/admin/newsletter/${row.id}/${endpoint}/`);
      setBanner({ type: 'success', text: `Updated subscription for ${row.email}.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Permanently remove subscriber "${row.email}"?`)) return;
    try {
      await api.delete(`/communications/admin/newsletter/${row.id}/`);
      setBanner({ type: 'success', text: `Removed ${row.email}.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    { key: 'email', label: 'Email', render: (r) => <span className="font-semibold text-forest-950">{r.email}</span> },
    { key: 'full_name', label: 'Name', render: (r) => r.full_name || '-' },
    {
      key: 'is_active',
      label: 'Status',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={r.is_active ? 'active' : 'unsubscribed'} label={r.is_active ? 'Active' : 'Unsubscribed'} />
          <StatusBadge status={r.is_confirmed ? 'approved' : 'pending'} label={r.is_confirmed ? 'Confirmed' : 'Unconfirmed'} />
        </div>
      ),
    },
    { key: 'subscribed_at', label: 'Subscribed', render: (r) => new Date(r.subscribed_at).toLocaleDateString() },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <button type="button" onClick={() => toggleSub(r)} className="btn-secondary px-2.5 py-1 text-xs">
            {r.is_active ? <><UserX className="h-3.5 w-3.5" /> Unsubscribe</> : <><RefreshCw className="h-3.5 w-3.5" /> Reactivate</>}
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
      <div>
        <h1 className="font-display text-2xl font-extrabold text-forest-950">Newsletter Subscribers</h1>
        <p className="text-sm text-slate-600">Search subscribers, process unsubscribe requests, and manage subscriber consent.</p>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by email or name..." className="input-field pl-9" />
        </div>
        <select value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className="input-field sm:w-48">
          <option value="">All Subscribers</option>
          <option value="true">Active Only</option>
          <option value="false">Unsubscribed Only</option>
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No newsletter subscribers yet." />
    </div>
  );
}
