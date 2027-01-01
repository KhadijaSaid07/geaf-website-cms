import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { AnimatedWords, FadeInSection, PageTransition } from '../../components/common/MotionPrimitives';

export default function TermsOfServicePage() {
  const settings = useSiteSettings();

  return (
    <PageTransition>
      <section className="bg-forest-950 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-solar-300">
            <FileText className="h-4 w-4" /> Legal & Governance
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            <AnimatedWords text="Terms of Service" />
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
              <h2 className="font-display text-xl font-bold text-forest-950">1. Acceptance of Terms</h2>
              <p className="mt-2">
                By accessing or using the official website of {settings.organization_name} (&quot;GEAF&quot;), located in {settings.location}, you agree to be bound by these Terms of Service and our{' '}
                <Link to="/privacy-policy" className="font-semibold text-forest-800 underline">
                  Privacy Policy
                </Link>
                . If you do not agree with these terms, please refrain from using this website.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">2. Purpose of This Website</h2>
              <p className="mt-2">
                This platform provides verified public information about GEAF&apos;s four core program areas (Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment), organizational projects, news, events, approved publications, and online forms for volunteering, membership, partnership inquiries, and general contact.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">3. Applications, Inquiries, and Accuracy</h2>
              <p className="mt-2">
                When submitting a volunteer application, membership application, partnership inquiry, or contact message, you agree to provide truthful, accurate, and complete information. Submission of an application does not guarantee approval; all submissions are reviewed by authorized GEAF personnel and tracked via a unique reference number.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">4. No Online Payments or Financial Transactions</h2>
              <p className="mt-2">
                GEAF does not process online donations, credit card transactions, or mobile money payments through this website. Any inquiry regarding donations or project support submitted via the Contact Us page is handled directly through official GEAF communication channels.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">5. Intellectual Property & Official Branding</h2>
              <p className="mt-2">
                The official GEAF logo, name, slogan (&quot;{settings.slogan}&quot;), published reports, documents, and original website content are the property of {settings.organization_name} unless otherwise credited. Public resources marked as downloadable may be used for non-commercial, educational, and informational purposes with proper attribution to GEAF.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">6. Acceptable Use & Security</h2>
              <p className="mt-2">
                You agree not to attempt unauthorized access to administrative accounts, APIs, or servers, submit automated spam, upload malicious files, or disrupt the normal operation of the platform. Authorized staff activities are monitored and recorded in immutable administrative activity logs.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-forest-950">7. Contact & Updates to Terms</h2>
              <p className="mt-2">
                GEAF may update these Terms of Service periodically to reflect operational or legal requirements. For questions regarding these terms, contact us at{' '}
                <a href={`mailto:${settings.email}`} className="font-semibold text-forest-800 underline">
                  {settings.email}
                </a>{' '}
                or visit our office in {settings.location}.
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
