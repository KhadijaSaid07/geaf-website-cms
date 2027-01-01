import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { AnimatedWords, FadeInSection, PageTransition } from '../../components/common/MotionPrimitives';

export default function PrivacyPolicyPage() {
  const settings = useSiteSettings();

  return (
    <PageTransition>
      <section className="bg-forest-950 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-solar-300">
            <Lock className="h-4 w-4" /> Data Protection & Privacy
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            <AnimatedWords text="Privacy Policy" />
          </h1>
          <p className="mt-3 text-sm text-forest-200">
            Effective Date: January 1, 2027 - {settings.organization_name}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeInSection>
          <div className="card-surface space-y-8 p-6 text-sm leading-relaxed text-slate-700 sm:p-10 sm:text-base">
            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">1. Our Commitment to Your Privacy</h2>
              <p className="mt-2">
                {settings.organization_name} (&quot;GEAF&quot;) respects your privacy and is committed to protecting the personal information you share with us when browsing our website, submitting applications, sending inquiries, or subscribing to our newsletter.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">2. Information We Collect</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Application & Inquiry Data:</strong> Name, email address, phone/WhatsApp number, location, skills, organization details, and message content voluntarily submitted via our Volunteer, Membership, Partnership, or Contact forms.
                </li>
                <li>
                  <strong>Newsletter Subscription Data:</strong> Email address and optional name when you opt in to receive GEAF updates.
                </li>
                <li>
                  <strong>Administrative Security Logs:</strong> For authorized staff accounts only, login events, role actions, and system changes are recorded for accountability and security auditing.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">3. How We Use Your Information</h2>
              <p className="mt-2">
                We use collected information strictly to review and respond to your applications or inquiries, issue unique status-tracking reference numbers, manage volunteer/membership coordination, and deliver official GEAF newsletter updates when you have subscribed. We do not sell, rent, or trade personal data to third parties.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">4. Data Protection & Confidentiality</h2>
              <p className="mt-2">
                Submitted records are stored securely in PostgreSQL and accessible only to authorized GEAF administrators based on role-based access control (RBAC). Internal administrative review notes are strictly private and are never exposed on public status-tracking pages.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">5. Newsletter Consent & Unsubscribing</h2>
              <p className="mt-2">
                Newsletter subscriptions are completely voluntary. You may withdraw your consent and unsubscribe at any time via our{' '}
                <Link to="/newsletter/unsubscribe" className="font-semibold text-forest-800 underline">
                  Newsletter Unsubscribe Page
                </Link>{' '}
                or by contacting us directly.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">6. Your Rights & Contact</h2>
              <p className="mt-2">
                You may request access to, correction of, or removal of your personal information held by GEAF by emailing{' '}
                <a href={`mailto:${settings.email}`} className="font-semibold text-forest-800 underline">
                  {settings.email}
                </a>{' '}
                or contacting us via WhatsApp at {settings.whatsapp}.
              </p>
            </section>

            <div className="flex items-center gap-2 rounded-2xl bg-forest-50 p-4 text-xs font-medium text-forest-900">
              <ShieldCheck className="h-5 w-5 shrink-0 text-forest-700" />
              <span>
                {settings.organization_name} - {settings.location}
              </span>
            </div>
          </div>
        </FadeInSection>
      </div>
    </PageTransition>
  );
}
