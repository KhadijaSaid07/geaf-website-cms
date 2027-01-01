import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

export default function ApprovalsPage() {
  const { isSuperAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    const params = statusFilter ? { status: statusFilter } : {};
    api
      .get('/cms/admin/approvals/', { params })
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleApprove = async (row) => {
    try {
      await api.post(`/cms/admin/approvals/${row.id}/approve/`, { auto_publish: true });
      setBanner({ type: 'success', text: `Approved and published "${row.content_title}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;
    try {
      await api.post(`/cms/admin/approvals/${rejectTarget.id}/reject/`, {
        review_reason: rejectReason.trim(),
      });
      setBanner({ type: 'success', text: `Rejected "${rejectTarget.content_title}" with feedback.` });
      setRejectTarget(null);
      setRejectReason('');
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'content_title',
      label: 'Content Item',
      render: (r) => (
        <div>
          <p className="font-semibold text-forest-950">{r.content_title}</p>
          <p className="text-xs text-slate-500">{r.content_type_display} #{r.object_id}</p>
        </div>
      ),
    },
    { key: 'submitted_by_name', label: 'Submitted By' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} label={r.status_display} /> },
    { key: 'review_reason', label: 'Review Feedback', render: (r) => r.review_reason || '-' },
    { key: 'submitted_at', label: 'Submitted', render: (r) => new Date(r.submitted_at).toLocaleString() },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        isSuperAdmin && r.status === 'pending' ? (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => handleApprove(r)} className="btn-primary px-2.5 py-1 text-xs">
              <Check className="h-3.5 w-3.5" /> Approve & Publish
            </button>
            <button
              type="button"
              onClick={() => { setRejectTarget(r); setRejectReason(''); }}
              className="btn-danger px-2.5 py-1 text-xs"
            >
              <X className="h-3.5 w-3.5" /> Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Reviewed</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Content Approvals</h1>
          <p className="text-sm text-slate-600">
            {isSuperAdmin
              ? 'Review, approve, or reject important website content submitted by Content Administrators.'
              : 'Track the approval status and Super Administrator feedback for your submitted content.'}
          </p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-44">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage="No content approval requests found." />

      <Modal isOpen={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title="Reject Content Submission">
        <form onSubmit={handleReject} className="space-y-4">
          <p className="text-sm text-slate-600">
            Provide a clear reason for rejecting <strong>{rejectTarget?.content_title}</strong> so the Content Administrator can revise and resubmit it.
          </p>
          <textarea
            required
            rows={4}
            className="input-field"
            placeholder="Reason for rejection..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectTarget(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-danger">Confirm Rejection</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
