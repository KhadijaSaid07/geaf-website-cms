import React, { useEffect, useState } from 'react';
import { Edit2, KeyRound, Plus, Power, Shield, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import PasswordInput from '../../components/common/PasswordInput';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

const EMPTY_USER = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  phone: '',
  job_title: '',
  role: '',
  password: '',
};

export default function UsersRolesPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [roleModal, setRoleModal] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/auth/users/'), api.get('/auth/roles/'), api.get('/auth/permissions/')])
      .then(([uRes, rRes, pRes]) => {
        setUsers(uRes.data?.results || uRes.data || []);
        setRoles(rRes.data || []);
        setPermissions(pRes.data || []);
      })
      .catch((err) => setBanner({ type: 'error', text: extractErrorMessage(err) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm(EMPTY_USER);
    setCreateOpen(true);
  };

  const openEditUser = (row) => {
    setEditingUser(row);
    setUserForm({
      username: row.username || '',
      email: row.email || '',
      first_name: row.first_name || '',
      last_name: row.last_name || '',
      phone: row.phone || '',
      job_title: row.job_title || '',
      role: row.role || '',
      password: '',
    });
    setCreateOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingUser) {
        const payload = { ...userForm };
        if (!payload.password) delete payload.password;
        await api.patch(`/auth/users/${editingUser.id}/`, payload);
        setBanner({ type: 'success', text: `Updated administrative account "${userForm.username}".` });
      } else {
        await api.post('/auth/users/', userForm);
        setBanner({ type: 'success', text: `Created administrative account "${userForm.username}".` });
      }
      setCreateOpen(false);
      setEditingUser(null);
      setUserForm(EMPTY_USER);
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (row) => {
    if (!window.confirm(`Permanently delete administrative account "${row.username}"?`)) return;
    try {
      await api.delete(`/auth/users/${row.id}/`);
      setBanner({ type: 'success', text: `Deleted administrative account "${row.username}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const toggleActive = async (row) => {
    try {
      await api.post(`/auth/users/${row.id}/toggle-active/`);
      setBanner({ type: 'success', text: `Updated active status for "${row.username}".` });
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/auth/users/${resetTarget.id}/reset-password/`, {
        new_password: resetPassword,
        must_change_password: true,
      });
      setBanner({ type: 'success', text: `Password reset for "${resetTarget.username}".` });
      setResetTarget(null);
      setResetPassword('');
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const openRolePerms = (role) => {
    setRoleModal(role);
    setSelectedPerms(role.permissions || []);
  };

  const saveRolePerms = async () => {
    setSaving(true);
    try {
      await api.put(`/auth/roles/${roleModal.id}/permissions/`, { permission_codes: selectedPerms });
      setBanner({ type: 'success', text: `Updated permissions for role "${roleModal.name}".` });
      setRoleModal(null);
      load();
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'username',
      label: 'Administrator',
      render: (r) => (
        <div>
          <p className="font-semibold text-forest-950">
            {r.first_name || r.last_name ? `${r.first_name} ${r.last_name}`.trim() : r.username}
          </p>
          <p className="text-xs text-slate-500">@{r.username} • {r.email}</p>
        </div>
      ),
    },
    { key: 'role_name', label: 'Role', render: (r) => <StatusBadge status="published" label={r.role_name || 'None'} /> },
    { key: 'is_active', label: 'Status', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} label={r.is_active ? 'Active' : 'Deactivated'} /> },
    { key: 'last_login', label: 'Last Login', render: (r) => (r.last_login ? new Date(r.last_login).toLocaleString() : 'Never') },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => {
        const isSuper = r.role_code === 'super_admin';
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => openEditUser(r)} className="btn-secondary px-2.5 py-1 text-xs">
              <Edit2 className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => { setResetTarget(r); setResetPassword(''); }}
              className="btn-secondary px-2.5 py-1 text-xs"
            >
              <KeyRound className="h-3.5 w-3.5" /> Reset Password
            </button>
            {isSuper ? (
              <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-bold text-forest-800">
                Protected
              </span>
            ) : (
              <>
                <button type="button" onClick={() => toggleActive(r)} className="btn-secondary px-2.5 py-1 text-xs">
                  <Power className="h-3.5 w-3.5" /> {r.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteUser(r)}
                  className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700"
                  title="Delete account"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Users, Roles & Permissions</h1>
          <p className="text-sm text-slate-600">Super Administrator control over staff accounts, role assignments, and granular permissions.</p>
        </div>
        <button type="button" onClick={openCreateUser} className="btn-primary">
          <Plus className="h-4 w-4" /> Create Admin Account
        </button>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      <DataTable columns={columns} data={users} loading={loading} />

      {/* Roles Matrix */}
      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-forest-950">Administrative Roles</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {roles.map((role) => (
            <div key={role.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-forest-700" />
                  <h3 className="font-display text-base font-bold text-forest-950">{role.name}</h3>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{role.description}</p>
                <p className="mt-3 text-xs font-semibold text-forest-800">
                  {role.permissions?.length || 0} permissions assigned
                </p>
              </div>
              {role.code !== 'super_admin' && (
                <button type="button" onClick={() => openRolePerms(role)} className="btn-secondary mt-4 text-xs">
                  Configure Permissions
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Create / Edit Admin Modal */}
      <Modal isOpen={createOpen} onClose={() => { setCreateOpen(false); setEditingUser(null); }} title={editingUser ? `Edit Admin: ${editingUser.username}` : 'Create Administrative Account'}>
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Username *</label>
              <input required className="input-field" value={userForm.username} onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input required type="email" className="input-field" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">First Name</label>
              <input className="input-field" value={userForm.first_name} onChange={(e) => setUserForm({ ...userForm, first_name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name</label>
              <input className="input-field" value={userForm.last_name} onChange={(e) => setUserForm({ ...userForm, last_name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Role *</label>
              <select required className="input-field" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                <option value="">Select Role</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {editingUser ? 'New Password (optional)' : 'Initial Password (min 8 chars) *'}
              </label>
              <PasswordInput required={!editingUser} minLength={8} value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} placeholder={editingUser ? 'Leave blank to keep current' : 'Create initial password'} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => { setCreateOpen(false); setEditingUser(null); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Account'}</button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal isOpen={Boolean(resetTarget)} onClose={() => setResetTarget(null)} title={`Reset Password: ${resetTarget?.username || ''}`}>
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">New Password (min 8 chars) *</label>
            <PasswordInput required minLength={8} value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} placeholder="Enter new password" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setResetTarget(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Updating...' : 'Reset Password'}</button>
          </div>
        </form>
      </Modal>

      {/* Configure Role Permissions Modal */}
      <Modal isOpen={Boolean(roleModal)} onClose={() => setRoleModal(null)} title={`Permissions: ${roleModal?.name || ''}`}>
        <div className="space-y-3">
          {permissions.map((p) => {
            const checked = selectedPerms.includes(p.code);
            return (
              <label key={p.id} className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs hover:bg-forest-50/40">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSelectedPerms((prev) =>
                      checked ? prev.filter((c) => c !== p.code) : [...prev, p.code]
                    )
                  }
                  className="mt-0.5"
                />
                <span>
                  <strong className="text-forest-950">{p.name}</strong> ({p.module})
                  <span className="block text-slate-500">{p.description}</span>
                </span>
              </label>
            );
          })}
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setRoleModal(null)} className="btn-secondary">Cancel</button>
            <button type="button" disabled={saving} onClick={saveRolePerms} className="btn-primary">
              {saving ? 'Saving...' : 'Save Role Permissions'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
