import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { extractErrorMessage } from '../../services/api';
import PasswordInput from '../../components/common/PasswordInput';
import ToastBanner from '../../components/common/ToastBanner';
import logoImg from '../../assets/logo.png';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') || '';
  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      setFeedback({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post(
        '/auth/password-reset-confirm/',
        { uid, token, new_password: newPassword },
        { skipAuth: true }
      );
      setFeedback({ type: 'success', text: res.data.detail });
      setNewPassword('');
      setConfirm('');
    } catch (err) {
      setFeedback({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-950 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="text-center">
          <img src={logoImg} alt="GEAF Logo" className="mx-auto h-16 w-16 rounded-full" />
          <h1 className="mt-3 font-display text-xl font-bold text-forest-950">Set New Password</h1>
        </div>
        {feedback && (
          <div className="mt-4">
            <ToastBanner type={feedback.type} message={feedback.text} />
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">New Password (min 8 characters)</label>
            <PasswordInput required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password</label>
            <PasswordInput required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
        <div className="mt-5 text-center">
          <Link to="/login" className="text-xs font-semibold text-forest-800 underline">
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
