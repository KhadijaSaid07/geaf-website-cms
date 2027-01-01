import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const [readFilter, setReadFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    const params = {};
    if (readFilter) params.is_read = readFilter;
    if (categoryFilter) params.category = categoryFilter;
    api
      .get('/reports/notifications/', { params })
      .then((res) => {
        setItems(res.data?.items || []);
        setUnreadCount(res.data?.count || 0);
        setSelectedIds([]);
      })
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [readFilter, categoryFilter]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : items.map((i) => i.id));
  };

  const markRead = async ({ ids = [], all = false }) => {
    setWorking(true);
    setBanner(null);
    try {
      const res = await api.post('/reports/notifications/mark-read/', all ? { all: true } : { ids });
      setBanner({ type: 'success', text: res.data.detail });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setWorking(false);
    }
  };

  const deleteIds = async (ids) => {
    if (!ids.length) return;
    if (!window.confirm(`Delete ${ids.length} selected notification(s)?`)) return;
    setWorking(true);
    setBanner(null);
    try {
      const res = await api.post('/reports/notifications/delete/', { ids });
      setBanner({ type: 'success', text: res.data.detail });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-950 to-forest-900 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-solar-300">
            <Bell className="h-4 w-4" /> System Alerts
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold">Notifications</h1>
          <p className="mt-1 text-sm text-forest-100/90">
            Stay updated on new applications, contact messages, content approvals, and security alerts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={working}
              onClick={() => markRead({ all: true })}
              className="btn-accent rounded-full px-5 py-2.5 text-xs"
            >
              <CheckCheck className="h-4 w-4" /> Mark All Read ({unreadCount})
            </button>
          )}
          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                disabled={working}
                onClick={() => markRead({ ids: selectedIds })}
                className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <Check className="mr-1 inline h-3.5 w-3.5" /> Mark Read ({selectedIds.length})
              </button>
              <button
                type="button"
                disabled={working}
                onClick={() => deleteIds(selectedIds)}
                className="btn-danger rounded-full px-4 py-2 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete ({selectedIds.length})
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'false', label: `Unread (${unreadCount})` },
            { value: 'true', label: 'Read' },
          ].map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setReadFilter(f.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                readFilter === f.value
                  ? 'bg-forest-900 text-white'
                  : 'bg-forest-50 text-forest-900 hover:bg-forest-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field rounded-full sm:w-56"
        >
          <option value="">All Categories</option>
          <option value="application">Applications & Partnerships</option>
          <option value="message">Contact Messages</option>
          <option value="approval">Content Approvals</option>
          <option value="security">Security Alerts</option>
          <option value="system">System Updates</option>
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      {/* Selectable Notifications Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
        <div className="w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-forest-50 text-xs font-bold uppercase tracking-wider text-forest-900">
              <tr>
                <th className="w-12 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all notifications"
                    className="h-4 w-4 rounded border-slate-300 accent-forest-800"
                  />
                </th>
                <th className="whitespace-nowrap px-4 py-3.5">Notification</th>
                <th className="whitespace-nowrap px-4 py-3.5">Category</th>
                <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                <th className="whitespace-nowrap px-4 py-3.5">Date</th>
                <th className="whitespace-nowrap px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading notifications...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    <Bell className="mx-auto mb-2 h-8 w-8 text-forest-700/40" />
                    No notifications found.
                  </td>
                </tr>
              ) : (
                items.map((n) => {
                  const checked = selectedIds.includes(n.id);
                  return (
                    <tr
                      key={n.id}
                      className={`transition-colors hover:bg-forest-50/50 ${
                        checked ? 'bg-forest-50/70' : !n.is_read ? 'bg-solar-50/30' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 align-top">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelect(n.id)}
                          aria-label={`Select notification ${n.id}`}
                          className="h-4 w-4 rounded border-slate-300 accent-forest-800"
                        />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className={`${n.is_read ? 'font-medium' : 'font-bold'} text-forest-950`}>
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top">
                        <StatusBadge status="published" label={n.category_display} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top">
                        <StatusBadge
                          status={n.is_read ? 'completed' : 'pending'}
                          label={n.is_read ? 'Read' : 'Unread'}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-slate-500">
                        {new Date(n.created_at).toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {!n.is_read && (
                            <button
                              type="button"
                              disabled={working}
                              onClick={() => markRead({ ids: [n.id] })}
                              className="btn-secondary px-2.5 py-1 text-xs"
                              title="Mark as read"
                            >
                              <Check className="h-3.5 w-3.5" /> Read
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (!n.is_read) api.post('/reports/notifications/mark-read/', { ids: [n.id] }).catch(() => {});
                              navigate(n.route);
                            }}
                            className="btn-secondary px-2.5 py-1 text-xs"
                            title="Open related page"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Open
                          </button>
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => deleteIds([n.id])}
                            className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                            title="Delete notification"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
