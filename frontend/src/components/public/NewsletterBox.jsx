import React, { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';

export default function NewsletterBox({ compact = false }) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(
        '/communications/public/newsletter/subscribe/',
        { email: email.trim(), full_name: fullName.trim(), website_url: websiteUrl },
        { skipAuth: true }
      );
      setFeedback({
        type: 'success',
        text: 'Thank you for subscribing to the Green Energy Access Foundation newsletter! Your subscription is now active.',
      });
      setEmail('');
      setFullName('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: extractErrorMessage(err, 'Unable to subscribe right now. Please try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={compact ? '' : 'rounded-2xl bg-forest-900 p-6 text-white sm:p-8'}>
      <div className="flex items-center gap-2 text-solar-300">
        <Mail className="h-5 w-5" />
        <span className="text-xs font-bold uppercase tracking-wider">GEAF Newsletter</span>
      </div>
      <h3 className="mt-2 font-display text-lg font-bold text-white">
        Stay Updated on Our Green Initiatives
      </h3>
      <p className="mt-1 text-sm text-forest-100/90">
        Receive official GEAF news, community updates, and upcoming events directly in your inbox.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <input
          type="text"
          name="website_url"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />
        <div className={`grid gap-2.5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name (optional)"
            className="w-full rounded-xl border border-forest-700 bg-forest-950/60 px-3.5 py-2.5 text-sm text-white placeholder-forest-300 focus:border-solar-400 focus:outline-none focus:ring-2 focus:ring-solar-400/30"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="w-full rounded-xl border border-forest-700 bg-forest-950/60 px-3.5 py-2.5 text-sm text-white placeholder-forest-300 focus:border-solar-400 focus:outline-none focus:ring-2 focus:ring-solar-400/30"
          />
        </div>
        <div>
          <button type="submit" disabled={submitting} className="btn-accent w-full sm:w-auto">
            <Send className="h-4 w-4" />
            {submitting ? 'Subscribing...' : 'Subscribe'}
          </button>
        </div>
      </form>

      {feedback && (
        <div
          className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40'
              : 'bg-red-500/20 text-red-100 ring-1 ring-red-400/40'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </div>
  );
}
