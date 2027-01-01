import React, { useEffect, useState } from 'react';
import { Eye, Plus, Search, Trash2, Users } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

const APP_TYPES = [
  { id: 'volunteers', label: 'Volunteer Applications', singular: 'Volunteer Application', endpoint: '/communications/admin/volunteers/' },
  { id: 'memberships', label: 'Membership Applications', singular: 'Membership Application', endpoint: '/communications/admin/memberships/' },
  { id: 'partnerships', label: 'Partnership Inquiries', singular: 'Partnership Inquiry', endpoint: '/communications/admin/partnerships/' },
];

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'more_info_required', label: 'More Information Required' },
];

export default function ApplicationsPage() {
  const [activeType, setActiveType] = useState(APP_TYPES[0]);
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('pending');
  const [statusComment, setStatusComment] = useState('');
  const [internalComments, setInternalComments] = useState('');
  const [notifyApplicant, setNotifyApplicant] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  // Admin manual create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({});

  const getDefaultCreateForm = (typeId) => {
    if (typeId === 'volunteers') {
      return {
        full_name: '',
        email: '',
        phone: '',
        location: 'Bububu, Zanzibar',
        area_of_interest: 'Green Energy',
        skills: '',
        availability: '',
        motivation: '',
        status: 'pending',
      };
    }
    if (typeId === 'memberships') {
      return {
        full_name: '',
        email: '',
        phone: '',
        location: 'Bububu, Zanzibar',
        occupation_or_organization: '',
        membership_type: 'individual',
        motivation: '',
        status: 'pending',
      };
    }
    return {
      organization_name: '',
      contact_person: '',
      email: '',
      phone: '',
      organization_type: '',
      partnership_area: 'Green Energy',
      proposal_summary: '',
      status: 'pending',
    };
  };

  const load = () => {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (search.trim()) params.search = search.trim();
    api
      .get(activeType.endpoint, { params })
      .then((res) => setItems(res.data?.results || res.data || []))
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [activeType, statusFilter, search]);

  const openCreate = () => {
    setCreateForm(getDefaultCreateForm(activeType.id));
    setCreateOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post(activeType.endpoint, createForm);
      setBanner({
        type: 'success',
        text: `${activeType.singular} added successfully! Reference: ${res.data.reference_number}`,
      });
      setCreateOpen(false);
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const openDetail = (row) => {
    setSelected(row);
    setNewStatus(row.status);
    setStatusComment('');
    setInternalComments(row.internal_comments || '');
    setNotifyApplicant(false);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post(`${activeType.endpoint}${selected.id}/update-status/`, {
        status: newStatus,
        comment: statusComment,
        internal_comments: internalComments,
        notify_applicant: notifyApplicant,
      });
      setSelected(res.data.item);
      setStatusComment('');
      setBanner({
        type: 'success',
        text: `Updated ${selected.reference_number} successfully! ${notifyApplicant ? res.data.email_notice : ''}`,
      });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete submission ${row.reference_number}?`)) return;
    try {
      await api.delete(`${activeType.endpoint}${row.id}/`);
      setBanner({ type: 'success', text: `Deleted submission ${row.reference_number} successfully.` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const columns = [
    {
      key: 'reference_number',
      label: 'Reference #',
      render: (r) => <span className="font-mono text-xs font-bold text-forest-900">{r.reference_number}</span>,
    },
    {
      key: 'applicant',
      label: activeType.id === 'partnerships' ? 'Organization / Contact' : 'Applicant',
      render: (r) => (
        <div>
          <p className="font-semibold text-forest-950">{r.organization_name || r.full_name}</p>
          <p className="text-xs text-slate-500">{r.email} - {r.phone}</p>
        </div>
      ),
    },
    {
      key: 'focus',
      label: 'Details',
      render: (r) => r.area_of_interest || r.membership_type_display || r.partnership_area || '-',
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} label={r.status_display} /> },
    { key: 'submitted_at', label: 'Submitted', render: (r) => new Date(r.submitted_at).toLocaleDateString() },
    {
      key: 'actions',
      label: 'Review',
      render: (r) => (
        <div className="flex gap-1.5">
          <button type="button" onClick={() => openDetail(r)} className="btn-secondary px-3 py-1.5 text-xs">
            <Eye className="h-3.5 w-3.5" /> Inspect & Update
          </button>
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="rounded-lg border border-red-200 px-2 py-1.5 text-xs text-red-700"
            title="Delete submission"
          >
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
            <Users className="h-4 w-4" /> Community Requests
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold">Volunteers, Members & Partnerships</h1>
          <p className="mt-1 text-sm text-forest-100/90">
            Add new records, review public submissions, update statuses, and record private internal notes.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-accent rounded-full px-6 py-2.5">
          <Plus className="h-4 w-4" /> Add {activeType.singular}
        </button>
      </div>

      {/* Type Tabs */}
      <div className="flex flex-wrap gap-2">
        {APP_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveType(t)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold ${
              activeType.id === t.id
                ? 'bg-forest-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-forest-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference #, name, organization, or email..."
            className="input-field rounded-full pl-10"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field rounded-full sm:w-56">
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}
      <DataTable columns={columns} data={items} loading={loading} emptyMessage={`No ${activeType.label.toLowerCase()} found.`} />

      {/* Admin Add New Record Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title={`Add ${activeType.singular}`}>
        <form onSubmit={handleCreate} className="space-y-4">
          {activeType.id === 'partnerships' ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization Name *</label>
                  <input required className="input-field" value={createForm.organization_name || ''} onChange={(e) => setCreateForm({ ...createForm, organization_name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Person *</label>
                  <input required className="input-field" value={createForm.contact_person || ''} onChange={(e) => setCreateForm({ ...createForm, contact_person: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input required type="email" className="input-field" value={createForm.email || ''} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
                  <input required className="input-field" value={createForm.phone || ''} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization Type</label>
                  <input className="input-field" value={createForm.organization_type || ''} onChange={(e) => setCreateForm({ ...createForm, organization_type: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Partnership Area *</label>
                  <select className="input-field" value={createForm.partnership_area || 'Green Energy'} onChange={(e) => setCreateForm({ ...createForm, partnership_area: e.target.value })}>
                    <option value="Green Energy">Green Energy</option>
                    <option value="Climate Change">Climate Change</option>
                    <option value="Environmental Conservation">Environmental Conservation</option>
                    <option value="Youth Empowerment">Youth Empowerment</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Proposal Summary *</label>
                <textarea required rows={3} className="input-field" value={createForm.proposal_summary || ''} onChange={(e) => setCreateForm({ ...createForm, proposal_summary: e.target.value })} />
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input required className="input-field" value={createForm.full_name || ''} onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                  <input required type="email" className="input-field" value={createForm.email || ''} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone *</label>
                  <input required className="input-field" value={createForm.phone || ''} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
                  <input required className="input-field" value={createForm.location || ''} onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })} />
                </div>
                {activeType.id === 'volunteers' ? (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Area of Interest *</label>
                      <select className="input-field" value={createForm.area_of_interest || 'Green Energy'} onChange={(e) => setCreateForm({ ...createForm, area_of_interest: e.target.value })}>
                        <option value="Green Energy">Green Energy</option>
                        <option value="Climate Change">Climate Change</option>
                        <option value="Environmental Conservation">Environmental Conservation</option>
                        <option value="Youth Empowerment">Youth Empowerment</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Availability</label>
                      <input className="input-field" value={createForm.availability || ''} onChange={(e) => setCreateForm({ ...createForm, availability: e.target.value })} />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Membership Type *</label>
                      <select className="input-field" value={createForm.membership_type || 'individual'} onChange={(e) => setCreateForm({ ...createForm, membership_type: e.target.value })}>
                        <option value="individual">Individual Member</option>
                        <option value="youth">Youth Member</option>
                        <option value="student">Student Member</option>
                        <option value="organizational">Organizational Member</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">Occupation / Organization</label>
                      <input className="input-field" value={createForm.occupation_or_organization || ''} onChange={(e) => setCreateForm({ ...createForm, occupation_or_organization: e.target.value })} />
                    </div>
                  </>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Motivation / Notes *</label>
                <textarea required rows={3} className="input-field" value={createForm.motivation || ''} onChange={(e) => setCreateForm({ ...createForm, motivation: e.target.value })} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : `Save ${activeType.singular}`}</button>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Review Submission: ${selected?.reference_number || ''}`}
        maxWidth="max-w-3xl"
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div><strong>Name / Org:</strong> {selected.organization_name || selected.full_name}</div>
              {selected.contact_person && <div><strong>Contact Person:</strong> {selected.contact_person}</div>}
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {selected.location && <div><strong>Location:</strong> {selected.location}</div>}
              <div><strong>Current Status:</strong> <StatusBadge status={selected.status} label={selected.status_display} /></div>
              <div className="sm:col-span-2">
                <strong>Motivation / Proposal:</strong>
                <p className="mt-1 whitespace-pre-line text-slate-700">{selected.motivation || selected.proposal_summary}</p>
              </div>
              {selected.skills && (
                <div className="sm:col-span-2">
                  <strong>Skills:</strong> {selected.skills}
                </div>
              )}
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 border-t border-slate-200 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Update Status</label>
                  <select className="input-field" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                    {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Status Change Note</label>
                  <input className="input-field" placeholder="Optional reason for status change" value={statusComment} onChange={(e) => setStatusComment(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Private Internal Comments (never visible to public visitors)
                </label>
                <textarea rows={3} className="input-field" value={internalComments} onChange={(e) => setInternalComments(e.target.value)} />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" checked={notifyApplicant} onChange={(e) => setNotifyApplicant(e.target.checked)} />
                Send status notification email (only sent if SMTP email integration is configured)
              </label>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="btn-secondary">Close</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Updating...' : 'Save Status & Notes'}</button>
              </div>
            </form>

            <div className="border-t border-slate-200 pt-4">
              <h4 className="font-display text-sm font-bold text-forest-950">Status History</h4>
              <div className="mt-2 space-y-2">
                {(selected.status_history || []).map((h) => (
                  <div key={h.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-semibold text-forest-900">
                        {h.previous_status ? `${h.previous_status} -> ` : ''}{h.new_status_display}
                      </span>
                      <span className="text-slate-500">
                        {h.changed_by_name} - {new Date(h.changed_at).toLocaleString()}
                      </span>
                    </div>
                    {h.comment && <p className="mt-1 text-slate-600">{h.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
