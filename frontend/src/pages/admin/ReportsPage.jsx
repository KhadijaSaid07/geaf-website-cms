import React, { useEffect, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileBarChart2,
  FileText,
  FolderKanban,
  Handshake,
  Layers,
  Mail,
  MessageSquare,
  RefreshCw,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ToastBanner from '../../components/common/ToastBanner';

const PERIODS = [
  { id: 'all', label: 'All Time' },
  { id: 'day', label: 'Today (Day)' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
  { id: 'custom', label: 'Custom Range' },
];

const ALL_CATEGORIES = [
  { id: 'all', label: 'All Reports (Overview)', perms: ['view_all_reports'] },
  { id: 'programs_projects', label: 'Programs & Projects', perms: ['view_all_reports', 'view_content_reports'] },
  { id: 'news_events', label: 'News & Events', perms: ['view_all_reports', 'view_content_reports'] },
  { id: 'applications', label: 'Volunteers, Members & Partnerships', perms: ['view_all_reports', 'view_communication_reports'] },
  { id: 'communications', label: 'Contact Messages', perms: ['view_all_reports', 'view_communication_reports'] },
  { id: 'newsletter', label: 'Newsletter Subscribers', perms: ['view_all_reports', 'view_communication_reports'] },
  { id: 'activity_logs', label: 'Activity Logs', perms: ['view_all_reports', 'view_activity_logs'] },
];

function getMetricVisual(label) {
  const lower = String(label || '').toLowerCase();
  if (lower.includes('user')) return { Icon: Shield, tone: 'bg-forest-900 text-solar-300' };
  if (lower.includes('program')) return { Icon: Layers, tone: 'bg-forest-100 text-forest-800' };
  if (lower.includes('completed') || lower.includes('approved')) return { Icon: CheckCircle2, tone: 'bg-emerald-100 text-emerald-800' };
  if (lower.includes('ongoing')) return { Icon: Clock, tone: 'bg-sky-100 text-sky-800' };
  if (lower.includes('pending') || lower.includes('planned')) return { Icon: Clock, tone: 'bg-amber-100 text-amber-800' };
  if (lower.includes('project')) return { Icon: FolderKanban, tone: 'bg-forest-100 text-forest-800' };
  if (lower.includes('volunteer')) return { Icon: Users, tone: 'bg-forest-100 text-forest-800' };
  if (lower.includes('member')) return { Icon: UserPlus, tone: 'bg-emerald-100 text-emerald-800' };
  if (lower.includes('partner')) return { Icon: Handshake, tone: 'bg-sky-100 text-sky-800' };
  if (lower.includes('message')) return { Icon: MessageSquare, tone: 'bg-red-100 text-red-800' };
  if (lower.includes('subscriber') || lower.includes('newsletter')) return { Icon: Mail, tone: 'bg-solar-100 text-forest-950' };
  if (lower.includes('activity') || lower.includes('login')) return { Icon: Activity, tone: 'bg-slate-100 text-slate-800' };
  return { Icon: FileBarChart2, tone: 'bg-forest-100 text-forest-800' };
}

export default function ReportsPage() {
  const { isSuperAdmin, hasAnyPerm } = useAuth();
  const visibleCategories = ALL_CATEGORIES.filter((c) => isSuperAdmin || hasAnyPerm(c.perms));

  const [category, setCategory] = useState(visibleCategories[0]?.id || 'all');
  const [period, setPeriod] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [banner, setBanner] = useState(null);

  const buildParams = () => {
    const params = { category, period };
    if (period === 'custom') {
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
    }
    return params;
  };

  const loadPreview = () => {
    if (period === 'custom' && !dateFrom && !dateTo) return;
    setLoadingPreview(true);
    setBanner(null);
    api
      .get('/reports/preview/', { params: buildParams() })
      .then((res) => setPreview(res.data))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err, 'Unable to load report preview.') }))
      .finally(() => setLoadingPreview(false));
  };

  useEffect(() => {
    loadPreview();
  }, [category, period, dateFrom, dateTo]);

  const downloadPdf = async () => {
    setBanner(null);
    if (period === 'custom' && !dateFrom && !dateTo) {
      setBanner({ type: 'error', text: 'Please select a start date or end date for Custom Range.' });
      return;
    }
    setDownloading(true);
    try {
      const res = await api.get('/reports/pdf/', { params: buildParams(), responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `GEAF_${category}_${period}_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1500);
      setBanner({ type: 'success', text: `PDF report "${preview?.title || category}" downloaded successfully!` });
    } catch (err) {
      let msg = 'Unable to download PDF report.';
      if (err?.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text);
          if (parsed.detail) msg = parsed.detail;
        } catch {
          // keep default
        }
      } else {
        msg = extractErrorMessage(err, msg);
      }
      setBanner({ type: 'error', text: msg });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 text-white shadow-xl sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-solar-400/40 bg-solar-400/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-solar-300">
            <FileBarChart2 className="h-3.5 w-3.5" /> Official Reporting Center
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">Reports & PDF Downloads</h1>
          <p className="mt-1 text-sm text-forest-100/90">
            View live summaries first, filter by Day, Week, Month, Year, All Time, or Custom Range, and download branded GEAF PDF reports.
          </p>
        </div>
        <button
          type="button"
          disabled={downloading}
          onClick={downloadPdf}
          className="btn-accent shrink-0 rounded-full px-6 py-3 shadow-lg"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'Preparing PDF...' : 'Download PDF Report'}
        </button>
      </div>

      {/* Category & Period Controls */}
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
        <div>
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-forest-800">
            1. Choose Report Category
          </p>
          <div className="flex flex-wrap gap-2">
            {visibleCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition duration-150 ${
                  category === c.id
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'bg-forest-50 text-forest-900 hover:bg-forest-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-800">
            <Calendar className="h-3.5 w-3.5" /> 2. Choose Time Period
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition duration-150 ${
                  period === p.id
                    ? 'bg-solar-400 text-forest-950 shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={loadPreview}
              className="btn-secondary ml-auto rounded-full px-4 py-1.5 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {period === 'custom' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Date From</label>
                <input type="date" className="input-field" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Date To</label>
                <input type="date" className="input-field" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
          )}
        </div>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      {/* Live On-Screen Report Preview */}
      {loadingPreview ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : preview ? (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-forest-100 bg-forest-50/70 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-extrabold text-forest-950 sm:text-xl">{preview.title}</h2>
              <p className="text-xs font-semibold text-forest-700">Active Period: {preview.period_label}</p>
            </div>
            <button type="button" disabled={downloading} onClick={downloadPdf} className="btn-primary rounded-full px-5 py-2.5 text-xs">
              <FileText className="h-4 w-4" />
              {downloading ? 'Downloading...' : 'Download This Report (PDF)'}
            </button>
          </div>

          {/* Balanced 3-Column Summary Cards with Icons & Hover Polish (12 cards = 4x3 zero gap) */}
          {preview.summary?.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {preview.summary.map((item) => {
                const { Icon, tone } = getMetricVisual(item.label);
                return (
                  <div
                    key={item.label}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-forest-400 hover:shadow-lg"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-1.5 font-display text-3xl font-extrabold text-forest-950">
                        {item.value}
                      </p>
                    </div>
                    <div className={`shrink-0 rounded-2xl p-3 transition-transform duration-200 group-hover:scale-105 ${tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Detailed Tables */}
          {(preview.sections || []).map((sec) => (
            <div key={sec.heading} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="flex items-center justify-between border-b border-slate-100 bg-forest-50/80 px-5 py-3.5">
                <h3 className="font-display text-sm font-extrabold text-forest-950">
                  {sec.heading}
                </h3>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-forest-800 ring-1 ring-forest-200">
                  {sec.rows?.length || 0} records
                </span>
              </div>
              <div className="w-full overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <tr>
                      {(sec.headers || []).map((h) => (
                        <th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {!sec.rows || sec.rows.length === 0 ? (
                      <tr>
                        <td colSpan={(sec.headers || []).length || 1} className="px-4 py-6 text-center text-slate-500">
                          No records found for this time period.
                        </td>
                      </tr>
                    ) : (
                      sec.rows.map((row, idx) => (
                        <tr key={idx} className="transition-colors hover:bg-forest-50/50">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-3 text-slate-700">{cell ?? '-'}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
