import React from 'react';

const STATUS_STYLES = {
  published: 'bg-forest-100 text-forest-900 border-forest-200',
  approved: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  completed: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  active: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  ongoing: 'bg-sky-100 text-sky-900 border-sky-200',
  under_review: 'bg-sky-100 text-sky-900 border-sky-200',
  planned: 'bg-amber-100 text-amber-900 border-amber-200',
  pending: 'bg-amber-100 text-amber-900 border-amber-200',
  pending_approval: 'bg-amber-100 text-amber-900 border-amber-200',
  more_info_required: 'bg-orange-100 text-orange-900 border-orange-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  unsubscribed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const text = label || key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {text}
    </span>
  );
}
