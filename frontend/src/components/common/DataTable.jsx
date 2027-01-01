import React from 'react';

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyMessage = 'No records found.',
  keyField = 'id',
}) {
  if (loading) {
    return (
      <div className="card-surface p-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-forest-200 border-t-forest-700" />
        <p className="mt-3 text-sm text-slate-500">Loading records...</p>
      </div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="w-full overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-forest-50/90 text-xs font-semibold uppercase tracking-wider text-forest-900">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-4 py-3.5 ${col.className || ''}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {!data || data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row[keyField]} className="transition hover:bg-forest-50/40">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 align-top ${col.cellClassName || ''}`}>
                      {col.render ? col.render(row) : row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
