import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { extractErrorMessage } from '../../services/api';
import { PageTransition } from '../../components/common/MotionPrimitives';
import ToastBanner from '../../components/common/ToastBanner';

export default function NewsletterActionPage({ mode = 'unsubscribe' }) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (mode === 'confirm' && token) {
      setLoading(true);
      api
        .post('/communications/public/newsletter/confirm/', { token }, { skipAuth: true })
        .then((res) => setStatusMsg({ type: 'success', text: res.data.detail }))
        .catch((err) => setStatusMsg({ type: 'error', text: extractErrorMessage(err) }))
        .finally(() => setLoading(false));
    } else if (mode === 'unsubscribe' && token) {
      setLoading(true);
      api
        .post('/communications/public/newsletter/unsubscribe/', { token }, { skipAuth: true })
        .then((res) => setStatusMsg({ type: 'success', text: res.data.detail }))
        .catch((err) => setStatusMsg({ type: 'error', text: extractErrorMessage(err) }))
        .finally(() => setLoading(false));
    }
  }, [mode, token]);

  const handleManualUnsubscribe = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await api.post(
        '/communications/public/newsletter/unsubscribe/',
        { email: email.trim() },
        { skipAuth: true }
      );
      setStatusMsg({ type: 'success', text: res.data.detail });
      setEmail('');
    } catch (err) {
      setStatusMsg({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-forest-950">
            {mode === 'confirm' ? 'Confirm Newsletter Subscription' : 'Unsubscribe from Newsletter'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {mode === 'confirm'
              ? 'Verifying your GEAF newsletter subscription...'
              : 'Enter your email address below to unsubscribe from GEAF newsletter updates.'}
          </p>

          {statusMsg && (
            <div className="mt-5">
              <ToastBanner type={statusMsg.type} message={statusMsg.text} />
            </div>
          )}

          {mode === 'unsubscribe' && !token && (
            <form onSubmit={handleManualUnsubscribe} className="mt-5 space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your subscribed email address"
                className="input-field"
              />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Processing...' : 'Unsubscribe'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm font-semibold text-forest-800 hover:underline">
              Return to GEAF Homepage
            </Link>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
