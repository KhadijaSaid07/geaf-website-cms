import React, { useEffect, useState } from 'react';
import { Activity, CheckSquare, Search, ShieldCheck, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [banner, setBanner] = useState(null);

  const loadLogs = () => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (action) params.action = action;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    api
      .get('/activity-logs/', { params })
      .then((res) => {
        setLogs(res.data?.results || res.data || []);
        setSelectedIds([]);
      })
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLogs();
  }, [search, action, dateFrom, dateTo]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allSelected = logs.length > 0 && selectedIds.length === logs.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(logs.map((l) => l.id));
    }
  };

  const clearIds = async (ids) => {
    if (!ids || ids.length === 0) return;
    if (!window.confirm(`Clear ${ids.length} selected activity log record(s)?`)) return;
    setClearing(true);
    setBanner(null);
    try {
      const res = await api.post('/activity-logs/clear/', { ids });
      setBanner({ type: 'success', text: res.data.detail });
      loadLogs();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Modern Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-950 to-forest-900 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-solar-300">
            <ShieldCheck className="h-4 w-4" /> Super Administrator Audit Trail
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold">System Activity Logs</h1>
          <p className="mt-1 text-sm text-forest-100/90">
            Monitor logins, content changes, approvals, user management, and report exports. Select one or more logs to clear.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={clearing}
              onClick={() => clearIds(selectedIds)}
              className="btn-danger rounded-full px-5 py-2.5"
            >
              <Trash2 className="h-4 w-4" />
              {clearing ? 'Clearing...' : `Clear Selected (${selectedIds.length})`}
            </button>
          )}
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold">
            <Activity className="mr-1.5 inline h-4 w-4 text-solar-300" />
            {logs.length} Records
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search user, description, ref..."
            className="input-field rounded-full pl-10"
          />
        </div>
        <select value={action} onChange={(e) => setAction(e.target.value)} className="input-field rounded-full">
          <option value="">All Actions</option>
          <option value="login">Login</option>
          <option value="logout">Logout</option>
          <option value="login_failed">Failed Login</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="publish">Publish</option>
          <option value="unpublish">Unpublish</option>
          <option value="approve">Approve</option>
          <option value="reject">Reject</option>
          <option value="status_change">Status Change</option>
          <option value="user_manage">User Manage</option>
          <option value="permission_change">Permission Change</option>
          <option value="report_generate">Report Generate</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="input-field rounded-full" title="From date" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="input-field rounded-full" title="To date" />
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      {/* Custom Selectable Activity Log Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
        <div className="w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-forest-50 text-xs font-bold uppercase tracking-wider text-forest-900">
              <tr>
                <th className="w-12 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    aria-label="Select all logs"
                    className="inline-flex items-center gap-1 text-forest-900"
                  >
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 accent-forest-800"
                    />
                  </button>
                </th>
                <th className="whitespace-nowrap px-4 py-3.5">Timestamp</th>
                <th className="whitespace-nowrap px-4 py-3.5">Administrator</th>
                <th className="whitespace-nowrap px-4 py-3.5">Action</th>
                <th className="whitespace-nowrap px-4 py-3.5">Module</th>
                <th className="whitespace-nowrap px-4 py-3.5">IP Address</th>
                <th className="px-4 py-3.5">Description</th>
                <th className="whitespace-nowrap px-4 py-3.5 text-right">Clear</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    Loading activity logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    <CheckSquare className="mx-auto mb-2 h-8 w-8 text-forest-700/50" />
                    No activity records match your filters.
                  </td>
                </tr>
              ) : (
                logs.map((r) => {
                  const checked = selectedIds.includes(r.id);
                  return (
                    <tr key={r.id} className={checked ? 'bg-forest-50/70' : ''}>
                      <td className="px-4 py-3.5 align-top">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelect(r.id)}
                          aria-label={`Select log ${r.id}`}
                          className="h-4 w-4 rounded border-slate-300 accent-forest-800"
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top text-xs text-slate-600">
                        {new Date(r.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-forest-950">{r.user_full_name || r.username_snapshot}</p>
                        <p className="text-xs text-slate-500">{r.role_snapshot || 'N/A'}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <StatusBadge status={r.action} label={r.action_display} />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <code className="rounded bg-slate-100 px-2 py-0.5 text-xs">{r.module}</code>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 align-top">
                        <code className="rounded bg-forest-50 px-2 py-0.5 font-mono text-xs font-semibold text-forest-900">
                          {r.ip_address || '-'}
                        </code>
                      </td>
                      <td className="px-4 py-3.5 align-top text-slate-700">
                        <p>{r.description}</p>
                        {r.record_reference && (
                          <span className="mt-0.5 inline-block font-mono text-[11px] text-slate-400">
                            Ref: {r.record_reference}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top text-right">
                        <button
                          type="button"
                          disabled={clearing}
                          onClick={() => clearIds([r.id])}
                          className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700"
                          title="Clear this log"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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
