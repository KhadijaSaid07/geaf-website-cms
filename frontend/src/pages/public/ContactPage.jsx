import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Instagram, Mail, MapPin, MessageCircle, Send, Sparkles } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import {
  AnimatedWords,
  FadeInSection,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import ToastBanner from '../../components/common/ToastBanner';

const CONTACT_CATEGORIES = [
  { value: 'general_inquiry', label: 'General Inquiry' },
  { value: 'partnership_opportunities', label: 'Partnership Opportunities' },
  { value: 'volunteering', label: 'Volunteering' },
  { value: 'membership', label: 'Membership' },
  { value: 'project_support', label: 'Project Support' },
  { value: 'donations', label: 'Donations' },
  { value: 'other', label: 'Other' },
];

const CONTACT_HERO =
  'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1800&q=85';

export default function ContactPage() {
  const settings = useSiteSettings();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    category: 'general_inquiry',
    subject: '',
    message: '',
    website_url: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const copyReference = (ref) => {
    if (!ref) return;
    navigator.clipboard?.writeText(ref).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const whatsappDigits = (settings.whatsapp || '+255622303897').replace(/[^0-9]/g, '');
  const instaHandle = (settings.instagram || '@greenenergyaccessfoundation').replace(/^@/, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setResult(null);
    setSubmitting(true);
    try {
      const res = await api.post('/communications/public/contact/', form, { skipAuth: true });
      setResult(res.data);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        category: 'general_inquiry',
        subject: '',
        message: '',
        website_url: '',
      });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Unable to send your message. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      {/* Visual Hero Header */}
      <section className="relative flex min-h-[50vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={CONTACT_HERO}
            alt="Contact Green Energy Access Foundation in Zanzibar"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Get in Touch
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
              <AnimatedWords text="Contact Us" trigger="mount" />
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Have a question, partnership idea, or community initiative to discuss? Connect directly with Green Energy Access Foundation (GEAF) in Bububu, Zanzibar, Tanzania.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Quick Contact Cards */}
        <FadeInSection>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="inline-flex rounded-2xl bg-forest-50 p-3 text-forest-800">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-forest-950">Office Location</h2>
              <p className="mt-1 text-sm text-slate-600">{settings.location}</p>
            </div>

            <a
              href={`mailto:${settings.email}`}
              className="block rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"
            >
              <div className="inline-flex rounded-2xl bg-forest-50 p-3 text-forest-800">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-forest-950">Official Email</h2>
              <p className="mt-1 break-all text-sm font-medium text-forest-700 underline">
                {settings.email}
              </p>
            </a>

            <a
              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hello Green Energy Access Foundation! I visited your official website and would like to connect with your team. Thank you!')}`}
              target="_blank"
              rel="noreferrer"
              className="block rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"
            >
              <div className="inline-flex rounded-2xl bg-emerald-50 p-3 text-emerald-800">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-forest-950">WhatsApp</h2>
              <p className="mt-1 text-sm font-medium text-forest-700 underline">{settings.whatsapp}</p>
            </a>

            <a
              href={`https://instagram.com/${instaHandle}`}
              target="_blank"
              rel="noreferrer"
              className="block rounded-3xl border border-slate-200 bg-white p-5 shadow-soft"
            >
              <div className="inline-flex rounded-2xl bg-solar-50 p-3 text-forest-950">
                <Instagram className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-base font-bold text-forest-950">Instagram</h2>
              <p className="mt-1 break-all text-sm font-medium text-forest-700 underline">
                {settings.instagram}
              </p>
            </a>
          </div>
        </FadeInSection>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <FadeInSection className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-9">
              <h2 className="font-display text-2xl font-extrabold text-forest-950">
                Send Us a Direct Message
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Select a category and send your message directly to the Green Energy Access Foundation Team. We do not process online donations or payments through this website.
              </p>

              {errorMsg && (
                <div className="mt-4">
                  <ToastBanner type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
                </div>
              )}

              {result && (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <div className="flex-1">
                      <p className="font-bold">
                        Your message has been submitted to the Green Energy Access Foundation Team!
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span>Reference Number:</span>
                        <span className="rounded-lg bg-white px-2.5 py-1 font-mono font-extrabold text-forest-900 ring-1 ring-emerald-300">
                          {result.reference_number}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyReference(result.reference_number)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          {copiedRef ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-emerald-950 ring-1 ring-emerald-200">
                        <p className="font-bold">Please save your reference number.</p>
                        <p className="mt-1">
                          To check the status of your inquiry anytime, visit{' '}
                          <Link to="/get-involved?tab=track" className="font-bold text-forest-800 underline">
                            Get Involved &gt; Track Application
                          </Link>{' '}
                          and enter your reference number.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <input
                  type="text"
                  className="hidden"
                  value={form.website_url}
                  onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                    <input
                      required
                      placeholder="Your full name"
                      className="input-field"
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                    <input
                      required
                      type="email"
                      placeholder="you@example.com"
                      className="input-field"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Phone / WhatsApp</label>
                    <input
                      placeholder="+255 ..."
                      className="input-field"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
                    <select
                      className="input-field"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {CONTACT_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Subject *</label>
                  <input
                    required
                    placeholder="What is your inquiry about?"
                    className="input-field"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Write your message here..."
                    className="input-field"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary rounded-full px-7 py-3">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </FadeInSection>

          {/* Map & Visual Side Panel */}
          <FadeInSection delay={0.1} className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl bg-forest-950 text-white shadow-xl">
              <MotionPicture
                src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80"
                alt="Green Energy Access Foundation Zanzibar"
                className="h-56 w-full"
              />
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-white">
                  Powering Communities, Protecting Nature
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-100/90">
                  Every message submitted here goes straight into the GEAF administrative dashboard with a unique reference number for timely follow-up.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-forest-950">Location Map</h3>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.location || 'Bububu, Zanzibar, Tanzania')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-forest-800 underline"
                >
                  Open in Google Maps
                </a>
              </div>
              <iframe
                title="Green Energy Access Foundation - Bububu, Zanzibar, Tanzania"
                src={
                  settings.google_maps_embed_url ||
                  'https://www.google.com/maps?q=Bububu,+Zanzibar,+Tanzania&output=embed'
                }
                className="mt-3 h-64 w-full rounded-2xl border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </FadeInSection>
        </div>
      </div>
    </PageTransition>
  );
}
