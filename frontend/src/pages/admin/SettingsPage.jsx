import React, { useEffect, useState } from 'react';
import { KeyRound, Save } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from '../../components/common/PasswordInput';
import ToastBanner from '../../components/common/ToastBanner';

export default function SettingsPage() {
  const { isSuperAdmin, hasPerm } = useAuth();
  const canManageSettings = isSuperAdmin || hasPerm('manage_settings');

  const [siteForm, setSiteForm] = useState(null);
  const [metricsText, setMetricsText] = useState('[]');
  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    if (canManageSettings) {
      api
        .get('/cms/admin/settings/')
        .then((res) => {
          setSiteForm(res.data);
          setMetricsText(JSON.stringify(res.data.impact_metrics || [], null, 2));
        })
        .catch(() => {});
    }
  }, [canManageSettings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    let parsedMetrics = [];
    try {
      parsedMetrics = JSON.parse(metricsText || '[]');
    } catch {
      setBanner({ type: 'error', text: 'Impact Metrics must be valid JSON array.' });
      return;
    }
    setSaving(true);
    setBanner(null);
    try {
      await api.put('/cms/admin/settings/', { ...siteForm, impact_metrics: parsedMetrics });
      setBanner({ type: 'success', text: 'GEAF website settings updated successfully.' });
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.new_password !== pwdForm.confirm) {
      setBanner({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setSaving(true);
    setBanner(null);
    try {
      const res = await api.post('/auth/change-password/', {
        current_password: pwdForm.current_password,
        new_password: pwdForm.new_password,
      });
      setBanner({ type: 'success', text: res.data.detail });
      setPwdForm({ current_password: '', new_password: '', confirm: '' });
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-forest-950">Settings & Security</h1>
        <p className="text-sm text-slate-600">Manage your account password and (for Super Administrators) global GEAF website settings.</p>
      </div>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      {canManageSettings && siteForm && (
        <form onSubmit={handleSaveSettings} className="card-surface space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Organization & Website Settings</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Organization Name</label>
              <input className="input-field" value={siteForm.organization_name || ''} onChange={(e) => setSiteForm({ ...siteForm, organization_name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Slogan</label>
              <input className="input-field" value={siteForm.slogan || ''} onChange={(e) => setSiteForm({ ...siteForm, slogan: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location</label>
              <input className="input-field" value={siteForm.location || ''} onChange={(e) => setSiteForm({ ...siteForm, location: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Official Email</label>
              <input type="email" className="input-field" value={siteForm.email || ''} onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">WhatsApp Contact</label>
              <input className="input-field" value={siteForm.whatsapp || ''} onChange={(e) => setSiteForm({ ...siteForm, whatsapp: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Instagram Handle</label>
              <input className="input-field" value={siteForm.instagram || ''} onChange={(e) => setSiteForm({ ...siteForm, instagram: e.target.value })} />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <label className="mb-1 block text-xs font-semibold text-slate-700">Google Maps Embed URL</label>
            <input type="url" className="input-field" placeholder="https://www.google.com/maps/embed?..." value={siteForm.google_maps_embed_url || ''} onChange={(e) => setSiteForm({ ...siteForm, google_maps_embed_url: e.target.value })} />
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={Boolean(siteForm.google_maps_confirmed)} onChange={(e) => setSiteForm({ ...siteForm, google_maps_confirmed: e.target.checked })} />
              Display confirmed Google Map on Contact Us page
            </label>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={Boolean(siteForm.impact_verified)} onChange={(e) => setSiteForm({ ...siteForm, impact_verified: e.target.checked })} />
              Enable Verified Community Impact Metrics on Homepage
            </label>
            <textarea rows={2} className="input-field" value={siteForm.impact_summary || ''} onChange={(e) => setSiteForm({ ...siteForm, impact_summary: e.target.value })} />
            <textarea rows={4} className="input-field font-mono text-xs" placeholder='[{"label": "Trees Planted", "value": "500"}]' value={metricsText} onChange={(e) => setMetricsText(e.target.value)} />
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </form>
      )}

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="card-surface max-w-xl space-y-4 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950">
          <KeyRound className="h-5 w-5 text-forest-700" />
          Change Your Password
        </h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Current Password *</label>
          <PasswordInput required value={pwdForm.current_password} onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })} placeholder="Enter current password" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">New Password (min 8 chars) *</label>
          <PasswordInput required minLength={8} value={pwdForm.new_password} onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })} placeholder="Enter new password" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password *</label>
          <PasswordInput required minLength={8} value={pwdForm.confirm} onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })} placeholder="Confirm new password" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Updating...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
