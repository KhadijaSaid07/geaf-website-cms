import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  FolderKanban,
  Handshake,
  HeartHandshake,
  Leaf,
  MapPin,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Sun,
  TreePine,
  UserPlus,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import {
  AnimatedWords,
  FadeInSection,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';
import logoImg from '../../assets/logo.png';

const PROGRAM_ICONS = {
  'green-energy': Sun,
  'climate-change': Compass,
  'environmental-conservation': TreePine,
  'youth-empowerment': Users,
};

const FALLBACK_PROGRAMS = [
  {
    id: 'p1',
    title: 'Green Energy',
    slug: 'green-energy',
    summary: 'Expanding clean, affordable, and reliable renewable energy solutions for communities.',
    resolved_image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'p2',
    title: 'Climate Change',
    slug: 'climate-change',
    summary: 'Building community resilience, climate awareness, and practical adaptation actions.',
    resolved_image:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'p3',
    title: 'Environmental Conservation',
    slug: 'environmental-conservation',
    summary: 'Protecting forests, ecosystems, and natural habitats for present and future generations.',
    resolved_image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=80',
  },
  {
    id: 'p4',
    title: 'Youth Empowerment',
    slug: 'youth-empowerment',
    summary: 'Equipping young people with green skills, leadership, and opportunities in sustainability.',
    resolved_image:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80',
  },
];

const CURATED_IMAGES = {
  hero: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1800&q=85',
  solarField: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  forestCanopy: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80',
  communityYouth: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80',
  actionBanner: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1600&q=80',
  ctaForest: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1600&q=80',
};

export default function HomePage() {
  const settings = useSiteSettings();
  const [pageData, setPageData] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [projects, setProjects] = useState([]);
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get('/cms/public/pages/home/', { skipAuth: true }),
      api.get('/cms/public/programs/', { skipAuth: true }),
      api.get('/cms/public/projects/?is_featured=true', { skipAuth: true }),
      api.get('/cms/public/news/', { skipAuth: true }),
      api.get('/cms/public/events/?timing=upcoming', { skipAuth: true }),
    ]).then(([homeRes, progRes, projRes, newsRes, eventRes]) => {
      if (!active) return;
      if (homeRes.status === 'fulfilled') setPageData(homeRes.value.data);
      if (progRes.status === 'fulfilled' && Array.isArray(progRes.value.data) && progRes.value.data.length > 0) {
        setPrograms(progRes.value.data);
      } else {
        setPrograms(FALLBACK_PROGRAMS);
      }
      if (projRes.status === 'fulfilled') setProjects(projRes.value.data?.results || projRes.value.data || []);
      if (newsRes.status === 'fulfilled') setNews((newsRes.value.data?.results || newsRes.value.data || []).slice(0, 3));
      if (eventRes.status === 'fulfilled') setEvents((eventRes.value.data?.results || eventRes.value.data || []).slice(0, 3));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const heroImage = pageData?.resolved_hero_image || CURATED_IMAGES.hero;
  const sections = pageData?.sections || {};
  const displayPrograms = programs.length > 0 ? programs : FALLBACK_PROGRAMS;

  return (
    <PageTransition>
      {/* 1. CINEMATIC FULL-SCREEN HERO WITH KEN BURNS MOTION & WORD ANIMATION */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-forest-950 pt-24 text-white">
        {/* Moving Hero Background Picture */}
        <motion.div
          initial={{ scale: 1.08, opacity: 0.4 }}
          animate={{ scale: [1.02, 1.1, 1.02], opacity: 0.48 }}
          transition={{ duration: 22, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/75 to-forest-900/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-forest-950/40" />

        {/* Subtle Animated Ambient Glow */}
        <motion.div
          animate={{ opacity: [0.18, 0.32, 0.18], scale: [1, 1.12, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 top-24 h-96 w-96 rounded-full bg-solar-400/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-solar-300 backdrop-blur"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Green Energy Access Foundation - Zanzibar</span>
              </motion.div>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                <AnimatedWords text={pageData?.title || settings.organization_name} delay={0.1} />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.4 }}
                className="mt-5 font-display text-xl font-bold text-solar-300 sm:text-2xl"
              >
                {pageData?.subtitle || settings.slogan}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.55 }}
                className="mt-5 max-w-2xl text-base leading-relaxed text-forest-100/95 sm:text-lg"
              >
                {pageData?.summary ||
                  'Working across Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment to build resilient, thriving communities.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/programs"
                  className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-7 py-3.5 text-sm font-bold text-forest-950 shadow-lg"
                >
                  Explore Our Programs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/get-involved"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md"
                >
                  Get Involved
                </Link>
              </motion.div>

              {/* 4 Pillars Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.9 }}
                className="mt-12 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 sm:grid-cols-4"
              >
                {['Green Energy', 'Climate Change', 'Conservation', 'Youth Leadership'].map((pill) => (
                  <div key={pill} className="flex items-center gap-2 text-xs font-medium text-forest-100">
                    <span className="h-2 w-2 rounded-full bg-solar-400" />
                    <span>{pill}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right Visual Composition with Floating Motion */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.25 }}
                className="relative mx-auto max-w-md"
              >
                <MotionPicture
                  src={CURATED_IMAGES.solarField}
                  alt="Renewable solar energy powering communities"
                  className="h-80 w-full rounded-3xl border border-white/15 shadow-2xl sm:h-[420px]"
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-6 -left-4 flex items-center gap-3.5 rounded-2xl border border-white/20 bg-forest-950/90 p-4 shadow-2xl backdrop-blur-md sm:-left-8"
                >
                  <img
                    src={logoImg}
                    alt="Official GEAF Logo"
                    className="h-14 w-14 rounded-full bg-white p-1 shadow-md"
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-white">GEAF Official</p>
                    <p className="text-xs text-solar-300">Powering Communities, Protecting Nature</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHO WE ARE - MODERN EDITORIAL SPLIT WITH MULTI-PHOTO COLLAGE */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Animated 3-Image Collage */}
            <div className="grid grid-cols-12 gap-4 lg:col-span-6">
              <div className="col-span-7 space-y-4">
                <MotionPicture
                  src={CURATED_IMAGES.forestCanopy}
                  alt="Lush forest canopy and environmental conservation"
                  className="h-64 rounded-3xl shadow-xl sm:h-80"
                />
                <FadeInSection delay={0.2}>
                  <div className="rounded-2xl bg-forest-900 p-5 text-white shadow-lg">
                    <p className="text-xs font-bold uppercase tracking-widest text-solar-300">
                      Our Commitment
                    </p>
                    <p className="mt-1.5 font-display text-base font-bold">
                      Clean Energy & Nature Protection Working Together
                    </p>
                  </div>
                </FadeInSection>
              </div>
              <div className="col-span-5 space-y-4 pt-8">
                <MotionPicture
                  src={CURATED_IMAGES.communityYouth}
                  alt="Young leaders driving community sustainability"
                  className="h-44 rounded-3xl shadow-xl sm:h-52"
                  delay={0.15}
                />
                <MotionPicture
                  src={CURATED_IMAGES.solarField}
                  alt="Clean solar energy panels"
                  className="h-44 rounded-3xl shadow-xl sm:h-52"
                  delay={0.25}
                />
              </div>
            </div>

            {/* Right Editorial Story */}
            <div className="lg:col-span-6 lg:pl-6">
              <FadeInSection direction="left">
                <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-forest-800">
                  <Leaf className="h-3.5 w-3.5 text-forest-700" />
                  Who We Are
                </span>

                <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                  <AnimatedWords
                    text={sections.intro_heading || 'Advancing Sustainable Communities in Zanzibar'}
                  />
                </h2>

                <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                  {sections.intro_body ||
                    'Green Energy Access Foundation (GEAF), based in Bububu, Zanzibar, Tanzania, works with communities and young people to promote clean energy access, climate awareness, and environmental stewardship.'}
                </p>

                <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                  {[
                    'Community-centered renewable energy awareness',
                    'Practical climate resilience & conservation',
                    'Youth capacity building & green leadership',
                    'Transparent, verifiable impact reporting',
                  ].map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5 rounded-2xl border border-forest-100 bg-forest-50/60 p-3.5 text-sm font-medium text-forest-950"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link to="/about" className="btn-primary rounded-full px-6 py-3">
                    Discover Our Story
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/contact" className="btn-secondary rounded-full px-6 py-3">
                    Connect With Us
                  </Link>
                </div>
              </FadeInSection>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR PROGRAMS - IMMERSIVE FULL-BLEED PHOTOGRAPHY SHOWCASE */}
      <section className="bg-forest-950 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-solar-300">
                <Sun className="h-4 w-4" />
                Core Focus Areas
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-5xl">
                <AnimatedWords text="Our Main Program Areas" />
              </h2>
            </div>
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur md:self-auto"
            >
              View All Programs
              <ArrowRight className="h-4 w-4 text-solar-300" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {displayPrograms.map((program, idx) => {
              const Icon = PROGRAM_ICONS[program.slug] || Leaf;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <FadeInSection key={program.id || program.slug} delay={idx * 0.1}>
                  <div className="relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-forest-900 shadow-2xl sm:min-h-[380px]">
                    <div className="absolute inset-0">
                      <MotionPicture
                        src={
                          program.resolved_image ||
                          FALLBACK_PROGRAMS[idx % FALLBACK_PROGRAMS.length].resolved_image
                        }
                        alt={program.title}
                        className="h-full w-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/65 to-forest-950/20" />
                    </div>

                    <div className="relative z-10 p-6 sm:p-8">
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-forest-950/70 px-3.5 py-1.5 text-xs font-bold text-solar-300 backdrop-blur">
                          <Icon className="h-4 w-4" />
                          <span>Program {num}</span>
                        </div>
                        <span className="font-display text-3xl font-extrabold text-white/20">
                          {num}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-2xl font-extrabold text-white sm:text-3xl">
                        {program.title}
                      </h3>
                      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-forest-100/90 sm:text-base">
                        {program.summary || program.description}
                      </p>

                      <div className="mt-6">
                        <Link
                          to={`/programs/${program.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-5 py-2.5 text-xs font-bold text-forest-950 sm:text-sm"
                        >
                          Explore Program
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </FadeInSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ACTION ON THE GROUND - FEATURED PROJECTS VISUAL SHOWCASE */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-forest-700">
                <FolderKanban className="h-4 w-4" />
                Action on the Ground
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
                <AnimatedWords text="Featured Projects & Initiatives" />
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 self-start rounded-full border border-forest-200 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 md:self-auto"
            >
              View All Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-3xl bg-slate-200" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            /* Rich visual showcase even before verified projects are published */
            <FadeInSection className="mt-10">
              <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 lg:grid-cols-12">
                <div className="relative min-h-[280px] lg:col-span-6">
                  <MotionPicture
                    src={CURATED_IMAGES.actionBanner}
                    alt="Renewable energy and environmental conservation initiatives"
                    className="h-full w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-forest-950/80 via-forest-950/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-solar-400 px-3 py-1 text-xs font-bold text-forest-950">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified Reporting Standard
                    </span>
                    <p className="mt-3 font-display text-xl font-bold">
                      Real Projects, Real Progress, Full Transparency
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
                    Verified Project Directory
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-forest-950">
                    Verified Projects Publishing Soon
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    GEAF publishes only verified planned, ongoing, and completed community projects with transparent locations, timelines, and progress milestones. As projects are approved in the GEAF CMS, they appear live right here.
                  </p>
                  <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                    {[
                      { label: 'Planned', color: 'bg-amber-50 text-amber-900 border-amber-200' },
                      { label: 'Ongoing', color: 'bg-sky-50 text-sky-900 border-sky-200' },
                      { label: 'Completed', color: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
                    ].map((st) => (
                      <div key={st.label} className={`rounded-2xl border px-3 py-3 text-xs font-bold ${st.color}`}>
                        {st.label}
                      </div>
                    ))}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link to="/get-involved?tab=partnership" className="btn-primary rounded-full px-6 py-2.5">
                      Propose a Partnership
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/programs" className="btn-secondary rounded-full px-6 py-2.5">
                      Explore Programs
                    </Link>
                  </div>
                </div>
              </div>
            </FadeInSection>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {projects.slice(0, 3).map((proj, idx) => (
                <FadeInSection key={proj.id} delay={idx * 0.1}>
                  <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200/80">
                    <div className="relative h-56 bg-forest-950">
                      <MotionPicture
                        src={proj.resolved_image || CURATED_IMAGES.actionBanner}
                        alt={proj.title}
                        className="h-full w-full"
                      />
                      <div className="absolute left-4 top-4">
                        <StatusBadge status={proj.project_status} label={proj.project_status_display} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                        {proj.program_title}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-bold text-forest-950">
                        {proj.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-forest-700" /> {proj.location}
                      </p>
                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                        {proj.description}
                      </p>
                      <div className="mt-5">
                        <div className="flex justify-between text-xs font-semibold text-forest-900">
                          <span>Completion Progress</span>
                          <span>{proj.progress_percentage}%</span>
                        </div>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-forest-100">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${proj.progress_percentage}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, ease: 'easeOut' }}
                            className="h-full rounded-full bg-forest-700"
                          />
                        </div>
                      </div>
                      <Link
                        to={`/projects/${proj.slug}`}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-800"
                      >
                        View Project Details <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </FadeInSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. TRANSPARENT VERIFIED IMPACT */}
      <section className="bg-forest-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-solar-300">
                Community Impact
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-4xl">
                Transparent, Verified Progress
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-100/90 sm:text-base">
                {settings.impact_summary}
              </p>
            </div>

            {settings.impact_verified && Array.isArray(settings.impact_metrics) && settings.impact_metrics.length > 0 ? (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {settings.impact_metrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className="rounded-3xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur"
                  >
                    <p className="font-display text-3xl font-extrabold text-solar-300">
                      {metric.value}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-forest-100">{metric.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-forest-700 bg-forest-950/60 p-5 text-center text-xs text-forest-200">
                GEAF publishes only verified organizational statistics. Administrators can enable and update verified impact figures in Settings.
              </div>
            )}
          </FadeInSection>
        </div>
      </section>

      {/* 6. LATEST NEWS & UPCOMING EVENTS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* News */}
            <FadeInSection>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-forest-950">
                  <Newspaper className="h-6 w-6 text-forest-700" />
                  Latest News & Updates
                </h2>
                <Link to="/news-events" className="text-sm font-bold text-forest-800">
                  View All
                </Link>
              </div>
              {news.length === 0 ? (
                <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-forest-50/50 p-6 text-sm text-slate-600">
                  Published GEAF news articles and official announcements will appear here automatically.
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {news.map((item) => (
                    <Link
                      key={item.id}
                      to={`/news/${item.slug}`}
                      className="flex gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      {item.resolved_image && (
                        <img
                          src={item.resolved_image}
                          alt={item.title}
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <StatusBadge status="published" label={item.category_display} />
                          {item.publication_date && <span>{item.publication_date}</span>}
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-forest-950">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                          {item.excerpt || item.content}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </FadeInSection>

            {/* Events */}
            <FadeInSection delay={0.12}>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-forest-950">
                  <Calendar className="h-6 w-6 text-forest-700" />
                  Upcoming Events
                </h2>
                <Link to="/news-events" className="text-sm font-bold text-forest-800">
                  View All
                </Link>
              </div>
              {events.length === 0 ? (
                <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-forest-50/50 p-6 text-sm text-slate-600">
                  No upcoming events are currently scheduled. Subscribe to our newsletter below to receive notifications as soon as new community events are announced.
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {events.map((ev) => (
                    <Link
                      key={ev.id}
                      to={`/events/${ev.slug}`}
                      className="flex gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      {ev.resolved_image && (
                        <img
                          src={ev.resolved_image}
                          alt={ev.title}
                          className="h-24 w-24 shrink-0 rounded-xl object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-forest-700">
                          {new Date(ev.start_datetime).toLocaleString()}
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold text-forest-950">
                          {ev.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5" /> {ev.location}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* 7. REDESIGNED GET INVOLVED SHOWCASE SECTION */}
      <section className="relative overflow-hidden bg-forest-950 py-24 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={CURATED_IMAGES.ctaForest}
            alt="Protecting nature and empowering communities"
            className="h-full w-full opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/90 via-forest-950/85 to-forest-950" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Get Involved With GEAF
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl">
              {sections.cta_heading || 'Join Us in Powering Communities and Protecting Nature'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-forest-100/90 sm:text-lg">
              {sections.cta_body ||
                'Every pair of hands, every voice, and every partnership accelerates clean energy and environmental stewardship in Zanzibar. Apply online in minutes - no account required.'}
            </p>
          </FadeInSection>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Volunteer With Us',
                desc: 'Share your time, energy, and skills on renewable energy outreach, tree planting, and youth climate workshops.',
                cta: 'Apply to Volunteer',
                to: '/get-involved?tab=volunteer',
                Icon: HeartHandshake,
                accent: 'bg-solar-400 text-forest-950',
              },
              {
                title: 'Become a Member',
                desc: 'Join GEAF as an individual, youth, student, or organizational member and help shape community sustainability.',
                cta: 'Apply for Membership',
                to: '/get-involved?tab=membership',
                Icon: UserPlus,
                accent: 'bg-emerald-400 text-forest-950',
              },
              {
                title: 'Partner With GEAF',
                desc: 'Collaborate with our team on clean energy initiatives, climate resilience research, and grassroots conservation.',
                cta: 'Submit Partnership Inquiry',
                to: '/get-involved?tab=partnership',
                Icon: Handshake,
                accent: 'bg-white text-forest-950',
              },
            ].map(({ title, desc, cta, to, Icon, accent }, idx) => (
              <FadeInSection key={title} delay={idx * 0.08}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-md">
                  <div>
                    <div className={`inline-flex rounded-2xl p-3.5 shadow-md ${accent}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-extrabold text-white">{title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-forest-100/90">{desc}</p>
                  </div>
                  <div className="mt-7">
                    <Link
                      to={to}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-solar-400 px-5 py-3 text-sm font-bold text-forest-950 shadow-md"
                    >
                      {cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
