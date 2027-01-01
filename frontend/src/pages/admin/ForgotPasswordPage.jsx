import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import ToastBanner from '../../components/common/ToastBanner';
import logoImg from '../../assets/logo.png';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post('/auth/password-reset/', { email: email.trim() }, { skipAuth: true });
      setFeedback({
        type: res.data.email_sent ? 'success' : 'info',
        text: res.data.detail,
      });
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
          <h1 className="mt-3 font-display text-xl font-bold text-forest-950">Reset Admin Password</h1>
          <p className="mt-1 text-xs text-slate-600">
            Enter your administrative email address to request a password reset link.
          </p>
        </div>

        {feedback && (
          <div className="mt-4">
            <ToastBanner type={feedback.type} message={feedback.text} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="admin@example.com"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Mail className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Request Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
