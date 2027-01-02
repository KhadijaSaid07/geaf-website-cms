import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import {
  AnimatedWords,
  FadeInSection,
  HoverLiftCard,
  MotionPicture,
  PageTransition,
  ParallaxImage,
} from '../../components/common/MotionPrimitives';

const ABOUT_IMAGES = {
  hero: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1800&q=85',
  solarCommunity: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  forestProtection: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80',
  youthAction: 'https://images.pexels.com/photos/6281977/pexels-photo-6281977.jpeg?auto=compress&cs=tinysrgb&w=1400',
};

export default function AboutPage() {
  const settings = useSiteSettings();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/cms/public/pages/about/', { skipAuth: true })
      .then((res) => setPage(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const sections = page?.sections || {};
  const coreValues = Array.isArray(sections.core_values) ? sections.core_values : [];
  const objectives = Array.isArray(sections.objectives) ? sections.objectives : [];
  const leadership = Array.isArray(sections.leadership) ? sections.leadership : [];

  const cleanText = (val, fallback) => {
    if (!val || String(val).includes('[Editable Placeholder]')) return fallback;
    return val;
  };

  return (
    <PageTransition>
      {/* Modern Editorial Hero Header */}
      <section className="relative flex min-h-[58vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={page?.resolved_hero_image || ABOUT_IMAGES.hero}
            alt="Green Energy Access Foundation environmental protection"
            className="h-full w-full opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              About GEAF
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              <AnimatedWords text={page?.title || settings.organization_name} trigger="mount" />
            </h1>
            <p className="mt-4 font-display text-lg font-semibold text-solar-300 sm:text-xl">
              {settings.slogan}
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              {page?.summary ||
                'Learn about our purpose, core values, strategic objectives, and our commitment to powering communities while protecting nature.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
            <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
          </div>
        ) : (
          <>
            {/* Editorial Story & Background Split */}
            <FadeInSection>
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest-800">
                      <Leaf className="h-3.5 w-3.5" /> Who We Are
                    </span>
                    <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                      <AnimatedWords text="Organization Introduction" trigger="inView" />
                    </h2>
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center rounded-full bg-forest-900 px-3.5 py-1 text-xs font-bold text-solar-300">
                        Founded: April 2025
                      </span>
                      <span className="inline-flex items-center rounded-full border border-forest-200 bg-forest-50 px-3.5 py-1 text-xs font-bold text-forest-900">
                        Bububu, Zanzibar, Tanzania
                      </span>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-600">
                      {cleanText(
                        sections.introduction,
                        'Founded in April 2025 in Bububu, Zanzibar, Tanzania, Green Energy Access Foundation (GEAF) is dedicated to advancing sustainable community development across four core program areas: Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment.'
                      )}
                    </p>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                      Guided by our slogan, <strong className="text-forest-950">Powering Communities, Protecting Nature</strong>, GEAF brings together local residents, students, young leaders, and partner organizations to promote clean renewable energy access, practical climate resilience, forest and ecosystem protection, and green leadership opportunities for youth across Zanzibar.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-4 lg:col-span-6">
                  <div className="col-span-7">
                    <ParallaxImage
                      src={ABOUT_IMAGES.solarCommunity}
                      alt="Clean solar energy for communities"
                      className="h-72 rounded-3xl shadow-xl sm:h-96"
                      offset={22}
                    />
                  </div>
                  <div className="col-span-5 flex flex-col gap-4 pt-6">
                    <MotionPicture
                      src={ABOUT_IMAGES.forestProtection}
                      alt="Protecting forests and natural ecosystems"
                      className="h-40 rounded-3xl shadow-lg sm:h-48"
                      delay={0.15}
                    />
                    <MotionPicture
                      src={ABOUT_IMAGES.youthAction}
                      alt="Youth empowerment and community leadership"
                      className="h-40 rounded-3xl shadow-lg sm:h-48"
                      delay={0.25}
                    />
                  </div>
                </div>
              </div>
            </FadeInSection>

            {/* Mission & Vision Visual Cards */}
            <div className="grid gap-6 lg:grid-cols-2">
              <HoverLiftCard>
                <div className="relative h-full overflow-hidden rounded-3xl bg-forest-950 p-8 text-white shadow-xl sm:p-10">
                  <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-solar-400/15 blur-2xl" />
                  <div className="relative z-10">
                    <div className="inline-flex rounded-2xl bg-solar-400 p-3 text-forest-950 shadow-md">
                      <Target className="h-6 w-6" />
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-extrabold">Our Mission</h2>
                    <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-forest-100/95">
                      {cleanText(
                        sections.mission,
                        'To empower communities with sustainable clean energy knowledge, environmental stewardship, and youth-led climate action.'
                      )}
                    </p>
                  </div>
                </div>
              </HoverLiftCard>

              <HoverLiftCard>
                <div className="relative h-full overflow-hidden rounded-3xl border border-forest-200 bg-gradient-to-br from-forest-50 via-white to-solar-50/40 p-8 shadow-xl sm:p-10">
                  <div className="relative z-10">
                    <div className="inline-flex rounded-2xl bg-forest-900 p-3 text-solar-300 shadow-md">
                      <Eye className="h-6 w-6" />
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-extrabold text-forest-950">
                      Our Vision
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
                      {cleanText(
                        sections.vision,
                        'Resilient communities thriving with clean energy access and protected natural ecosystems.'
                      )}
                    </p>
                  </div>
                </div>
              </HoverLiftCard>
            </div>

            {/* Core Values & Objectives */}
            <FadeInSection>
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-forest-100 p-2.5 text-forest-800">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-forest-950">
                      Core Values
                    </h2>
                  </div>
                  <div className="mt-6 space-y-3">
                    {coreValues.map((val, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-2xl bg-forest-50/70 p-3.5 text-sm font-medium text-forest-950"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                        <span>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-solar-100 p-2.5 text-forest-950">
                      <Compass className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold text-forest-950">
                      Key Objectives
                    </h2>
                  </div>
                  <div className="mt-6 space-y-3">
                    {objectives.map((obj, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 text-sm font-medium text-slate-800"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-solar-300">
                          {i + 1}
                        </span>
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeInSection>

            {/* Leadership (hidden until verified leadership profiles exist) */}
            {leadership.length > 0 && (
              <FadeInSection>
                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-forest-900 p-2.5 text-solar-300">
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-extrabold text-forest-950">
                          Leadership & Governance
                        </h2>
                        <p className="text-xs text-slate-500">
                          Verified leadership information published by GEAF
                        </p>
                      </div>
                    </div>
                    <Link to="/get-involved" className="btn-primary rounded-full px-5 py-2.5 text-xs">
                      <HeartHandshake className="h-4 w-4" /> Work With Us
                    </Link>
                  </div>

                  <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {leadership.map((member, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-forest-100 bg-forest-50/50 p-5"
                      >
                        <h3 className="font-display text-base font-bold text-forest-950">
                          {member.name}
                        </h3>
                        <p className="text-xs font-semibold text-forest-700">{member.role}</p>
                        {member.bio && <p className="mt-2 text-sm text-slate-600">{member.bio}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </FadeInSection>
            )}

            {/* Bottom Motivating CTA */}
            <FadeInSection>
              <div className="rounded-3xl bg-forest-950 p-8 text-center text-white sm:p-12">
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Explore How We Turn Vision Into Action
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm text-forest-100/90 sm:text-base">
                  Discover our four core program areas or submit a volunteer, membership, or partnership application today.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3.5">
                  <Link
                    to="/programs"
                    className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-6 py-3 text-sm font-bold text-forest-950"
                  >
                    Our Programs <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/get-involved"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white"
                  >
                    Get Involved
                  </Link>
                </div>
              </div>
            </FadeInSection>
          </>
        )}
      </div>
    </PageTransition>
  );
}
