import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
  HoverLiftCard,
  KineticMarquee,
  MotionPicture,
  PageTransition,
  ParallaxImage,
  RotatingWords,
} from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';
import logoImg from '../../assets/logo.png';
import youthEmpowermentTzImg from '../../assets/youth-empowerment-tz.jpg';

const PROGRAM_ICONS = {
  'green-energy': Sun,
  'climate-change': Compass,
  'environmental-conservation': TreePine,
  'youth-empowerment': Users,
};

const MODEST_YOUTH_IMAGE = youthEmpowermentTzImg;

function resolveSafeImage(url, fallback) {
  if (!url) return fallback;
  if (
    url.includes('1529156069898') ||
    url.includes('1488521787991') ||
    url.includes('1531482615713') ||
    url.includes('1522071820081') ||
    url.includes('6281986')
  ) {
    return MODEST_YOUTH_IMAGE;
  }
  return url;
}

const HERO_SLIDES = [
  {
    tag: 'Green Energy',
    caption: 'Clean Solar Solutions for Zanzibar Communities',
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=85',
  },
  {
    tag: 'Environmental Conservation',
    caption: 'Protecting Forests, Mangroves & Natural Habitats',
    image:
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1600&q=85',
  },
  {
    tag: 'Climate Change',
    caption: 'Building Resilient Coastal & Rural Communities',
    image:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1600&q=85',
  },
  {
    tag: 'Youth Empowerment',
    caption: 'Equipping Young Leaders for a Sustainable Future',
    image: MODEST_YOUTH_IMAGE,
  },
];

const HERO_ROTATING_PHRASES = [
  'Powering Communities, Protecting Nature.',
  'Expanding Clean Renewable Energy.',
  'Protecting Forests & Coastal Ecosystems.',
  'Empowering Youth Climate Leaders.',
];

const MARQUEE_ITEMS = [
  'Established April 2025',
  'Green Energy Access',
  'Climate Change Resilience',
  'Environmental Conservation',
  'Youth Empowerment',
  'Bububu, Zanzibar, Tanzania',
  'Powering Communities, Protecting Nature',
];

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
    resolved_image: MODEST_YOUTH_IMAGE,
  },
];

const CURATED_IMAGES = {
  solarField: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
  forestCanopy: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80',
  communityYouth: MODEST_YOUTH_IMAGE,
  actionBanner: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1600&q=80',
  treePlanting: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
};

export default function HomePage() {
  const settings = useSiteSettings();
  const [pageData, setPageData] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [projects, setProjects] = useState([]);
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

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

  const currentSlide = HERO_SLIDES[slideIndex];
  const sections = pageData?.sections || {};
  const displayPrograms = programs.length > 0 ? programs : FALLBACK_PROGRAMS;

  return (
    <PageTransition>
      {/* 1. MODERN INTERNATIONAL HERO WITH LIVE PHOTO SLIDESHOW, KEN BURNS & KINETIC WORD ROTATION */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        {/* Animated Crossfading Background */}
        <AnimatePresence mode="sync">
          <motion.div
            key={currentSlide.image}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 0.4, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${currentSlide.image})` }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-forest-950/35" />

        {/* Soft Ambient Solar Glow */}
        <motion.div
          animate={{ opacity: [0.16, 0.34, 0.16], scale: [1, 1.15, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-solar-400/20 blur-3xl"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & Kinetic Typography */}
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-solar-300 backdrop-blur"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Green Energy Access Foundation - Zanzibar</span>
              </motion.div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                <AnimatedWords
                  text={pageData?.title || settings.organization_name}
                  trigger="mount"
                  delay={0.08}
                />
              </h1>

              {/* Live Kinetic Rotating Tagline */}
              <div className="mt-5 min-h-[2.25rem] font-display text-xl font-bold text-solar-300 sm:text-2xl">
                <RotatingWords
                  phrases={[
                    pageData?.subtitle || settings.slogan,
                    ...HERO_ROTATING_PHRASES.slice(1),
                  ]}
                  intervalMs={3400}
                />
              </div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.45 }}
                className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/95 sm:text-lg"
              >
                {pageData?.summary ||
                  'Working across Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment to build resilient, thriving communities.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/programs"
                  className="group inline-flex items-center gap-2 rounded-full bg-solar-400 px-7 py-3.5 text-sm font-bold text-forest-950 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-solar-300"
                >
                  Explore Our Programs
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/get-involved"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                >
                  Get Involved
                </Link>
              </motion.div>

              {/* Interactive Slide Pillar Tabs */}
              <div className="mt-10 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-6 sm:grid-cols-4">
                {HERO_SLIDES.map((s, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={s.tag}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition duration-200 ${
                        active
                          ? 'bg-white/15 text-solar-300 ring-1 ring-solar-400/50'
                          : 'text-forest-100/80 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                          active ? 'bg-solar-400' : 'bg-white/35'
                        }`}
                      />
                      <span className="truncate">{s.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive Live Photo Frame with Ken Burns + Floating Badge */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative mx-auto max-w-md"
              >
                <div className="relative h-80 w-full overflow-hidden rounded-3xl border border-white/20 bg-forest-900 shadow-2xl sm:h-[420px]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentSlide.image}
                      src={currentSlide.image}
                      alt={currentSlide.caption}
                      initial={{ opacity: 0, scale: 1.12 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <span className="inline-block rounded-full bg-solar-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-950">
                      {currentSlide.tag}
                    </span>
                    <p className="mt-2 font-display text-sm font-bold text-white sm:text-base">
                      {currentSlide.caption}
                    </p>
                  </div>
                </div>

                {/* Gently Floating Brand Seal */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="mt-4 flex items-center gap-3.5 rounded-2xl border border-white/20 bg-forest-950/90 p-3.5 shadow-2xl backdrop-blur-md sm:absolute sm:-left-8 sm:-top-5 sm:mt-0"
                >
                  <img
                    src={logoImg}
                    alt="Official GEAF Logo"
                    className="h-12 w-12 rounded-full bg-white p-1 shadow-md"
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-white">GEAF Official</p>
                    <p className="text-xs text-solar-300">Zanzibar, Tanzania</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC CONTINUOUS MARQUEE STRIP */}
      <div className="border-y border-forest-800 bg-forest-900 py-3.5">
        <KineticMarquee items={MARQUEE_ITEMS} speed={28} />
      </div>

      {/* 2. WHO WE ARE - REDESIGNED MODERN EDITORIAL & DETAILED EXPLANATION */}
      <section className="relative overflow-hidden bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Rich Editorial Explanation */}
            <div className="lg:col-span-7">
              <FadeInSection direction="right">
                <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-forest-800">
                  <Leaf className="h-3.5 w-3.5 text-forest-700" />
                  Who We Are
                </span>

                <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight text-forest-950 sm:text-4xl">
                  <AnimatedWords
                    text={sections.intro_heading || 'Powering Sustainable Communities Across Zanzibar'}
                    trigger="inView"
                  />
                </h2>

                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  {sections.intro_body ||
                    'Founded in April 2025 and based in Bububu, Zanzibar, Tanzania, Green Energy Access Foundation (GEAF) is a community-focused environmental and clean energy organization guided by our slogan: Powering Communities, Protecting Nature.'}
                </p>

                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  We work closely with local residents, students, young leaders, and community partners to expand awareness and adoption of clean renewable energy, strengthen climate resilience, protect forests and coastal ecosystems, and open practical green leadership opportunities for youth.
                </p>

                {/* 4 Pillars Mini Cards */}
                <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                  {[
                    {
                      Icon: Sun,
                      title: 'Green Energy Access',
                      text: 'Promoting affordable solar and clean energy awareness for homes and communities.',
                    },
                    {
                      Icon: Compass,
                      title: 'Climate Change Action',
                      text: 'Building local climate literacy, adaptation skills, and community resilience.',
                    },
                    {
                      Icon: TreePine,
                      title: 'Environmental Conservation',
                      text: 'Protecting trees, natural habitats, and clean surroundings for future generations.',
                    },
                    {
                      Icon: Users,
                      title: 'Youth Empowerment',
                      text: 'Equipping young women and men with green skills, workshops, and leadership roles.',
                    },
                  ].map(({ Icon, title, text }) => (
                    <div
                      key={title}
                      className="flex items-start gap-3 rounded-2xl border border-forest-100 bg-forest-50/60 p-4 transition duration-200 hover:border-forest-300 hover:bg-white hover:shadow-sm"
                    >
                      <div className="mt-0.5 rounded-xl bg-forest-900 p-2 text-solar-300 shadow-xs">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-forest-950">{title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap gap-3.5">
                  <Link to="/about" className="btn-primary rounded-full px-6 py-3">
                    Read Our Full Story
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/contact" className="btn-secondary rounded-full px-6 py-3">
                    Connect With Our Team
                  </Link>
                </div>
              </FadeInSection>
            </div>

            {/* Right Clean Aligned Visual Showcase */}
            <div className="space-y-4 lg:col-span-5">
              <ParallaxImage
                src={CURATED_IMAGES.communityYouth}
                alt="Zanzibar youth collaborating on solar energy and tree planting"
                className="h-64 rounded-3xl shadow-xl sm:h-72"
                offset={18}
              />
              <div className="grid grid-cols-2 gap-4">
                <MotionPicture
                  src={CURATED_IMAGES.forestCanopy}
                  alt="Protecting forests and natural habitats in Zanzibar"
                  className="h-40 rounded-2xl shadow-md"
                />
                <div className="flex flex-col justify-between rounded-2xl bg-forest-950 p-5 text-white shadow-md">
                  <span className="inline-flex w-fit rounded-full bg-solar-400/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-solar-300">
                    Since April 2025
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold leading-snug text-white">
                      Bububu, Zanzibar, Tanzania
                    </p>
                    <p className="mt-1 text-xs text-forest-200">
                      Community-led clean energy & nature stewardship.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR PROGRAMS - IMMERSIVE FULL-BLEED PHOTOGRAPHY SHOWCASE */}
      <section className="bg-forest-950 py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-solar-300">
                <Sun className="h-4 w-4" />
                Core Focus Areas
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-5xl">
                <AnimatedWords text="Our Main Program Areas" trigger="inView" />
              </h2>
            </div>
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 md:self-auto"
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
                <HoverLiftCard key={program.id || program.slug}>
                  <div className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-forest-900 shadow-2xl sm:min-h-[380px]">
                    <div className="absolute inset-0">
                      <MotionPicture
                        src={resolveSafeImage(
                          program.resolved_image,
                          FALLBACK_PROGRAMS[idx % FALLBACK_PROGRAMS.length].resolved_image
                        )}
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

                      <div className="mt-4 h-1 w-10 rounded-full bg-solar-400 transition-all duration-300 group-hover:w-20" />

                      <h3 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                        {program.title}
                      </h3>
                      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-forest-100/90 sm:text-base">
                        {program.summary || program.description}
                      </p>

                      <div className="mt-6">
                        <Link
                          to={`/programs/${program.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-5 py-2.5 text-xs font-bold text-forest-950 transition hover:bg-solar-300 sm:text-sm"
                        >
                          Explore Program
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </HoverLiftCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ACTION ON THE GROUND - FEATURED PROJECTS VISUAL SHOWCASE */}
      <section className="bg-slate-50 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-forest-700">
                <FolderKanban className="h-4 w-4" />
                Action on the Ground
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
                <AnimatedWords text="Featured Projects & Initiatives" trigger="inView" />
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 self-start rounded-full border border-forest-200 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 transition hover:bg-forest-50 md:self-auto"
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
              {projects.slice(0, 3).map((proj) => (
                <HoverLiftCard key={proj.id}>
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
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-950"
                      >
                        View Project Details <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </HoverLiftCard>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. TRANSPARENT VERIFIED IMPACT (hidden until verified impact metrics are enabled in Settings) */}
      {settings.impact_verified && Array.isArray(settings.impact_metrics) && settings.impact_metrics.length > 0 && (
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
            </FadeInSection>
          </div>
        </section>
      )}

      {/* 6. LATEST NEWS & UPCOMING EVENTS (only shown when published items exist) */}
      {(news.length > 0 || events.length > 0) && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className={`grid gap-10 ${news.length > 0 && events.length > 0 ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
              {news.length > 0 && (
                <FadeInSection>
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-forest-950">
                      <Newspaper className="h-6 w-6 text-forest-700" />
                      Latest News & Updates
                    </h2>
                    <Link to="/news-events" className="text-sm font-bold text-forest-800 hover:text-forest-950">
                      View All
                    </Link>
                  </div>
                  <div className="mt-5 space-y-4">
                    {news.map((item) => (
                      <Link
                        key={item.id}
                        to={`/news/${item.slug}`}
                        className="flex gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md"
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
                </FadeInSection>
              )}

              {events.length > 0 && (
                <FadeInSection delay={0.12}>
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-forest-950">
                      <Calendar className="h-6 w-6 text-forest-700" />
                      Upcoming Events
                    </h2>
                    <Link to="/news-events" className="text-sm font-bold text-forest-800 hover:text-forest-950">
                      View All
                    </Link>
                  </div>
                  <div className="mt-5 space-y-4">
                    {events.map((ev) => (
                      <Link
                        key={ev.id}
                        to={`/events/${ev.slug}`}
                        className="flex gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-md"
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
                </FadeInSection>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 7. MOTIVATING & ATTRACTIVE GET INVOLVED WITH GEAF SECTION */}
      <section className="relative overflow-hidden border-t border-forest-100 bg-gradient-to-b from-forest-50 via-white to-forest-50 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-900 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Get Involved With GEAF
            </span>
            <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight text-forest-950 sm:text-5xl">
              <AnimatedWords
                text={sections.cta_heading || 'Be the Spark That Powers a Greener Future'}
                trigger="inView"
                className="justify-center"
              />
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {sections.cta_body ||
                'Real environmental change begins when caring people step forward together. Whether you give your time as a volunteer, stand with us as a member, or build a lasting partnership, your action helps power communities and protect nature across Zanzibar.'}
            </p>
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-forest-800">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                No account required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Instant tracking reference number
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Active since April 2025
              </span>
            </div>
          </FadeInSection>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {[
              {
                num: '01',
                tag: 'Hands-On Impact',
                title: 'Volunteer With Us',
                desc: 'Turn your passion into purpose. Join community tree-planting drives, clean-energy outreach, and youth environmental workshops that directly uplift families.',
                cta: 'Apply to Volunteer',
                to: '/get-involved?tab=volunteer',
                image: CURATED_IMAGES.treePlanting,
                Icon: HeartHandshake,
                accent: 'bg-solar-400 text-forest-950',
                btnClass:
                  'bg-solar-400 text-forest-950 hover:bg-solar-300 shadow-md',
              },
              {
                num: '02',
                tag: 'Belong & Lead',
                title: 'Become a Member',
                desc: 'Stand with a dedicated community of youth, students, professionals, and citizens committed to clean energy access and protecting our natural heritage.',
                cta: 'Apply for Membership',
                to: '/get-involved?tab=membership',
                image: CURATED_IMAGES.communityYouth,
                Icon: UserPlus,
                accent: 'bg-forest-900 text-solar-300',
                btnClass:
                  'bg-forest-900 text-white hover:bg-forest-800 shadow-md',
              },
              {
                num: '03',
                tag: 'Multiply Impact',
                title: 'Partner With GEAF',
                desc: 'Collaborate with our team on renewable energy projects, climate resilience research, and grassroots conservation programs built for lasting community benefit.',
                cta: 'Submit Partnership Inquiry',
                to: '/get-involved?tab=partnership',
                image: CURATED_IMAGES.solarField,
                Icon: Handshake,
                accent: 'bg-emerald-700 text-white',
                btnClass:
                  'bg-emerald-700 text-white hover:bg-emerald-800 shadow-md',
              },
            ].map(({ num, tag, title, desc, cta, to, image, Icon, accent, btnClass }) => (
              <HoverLiftCard key={title}>
                <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest-100 bg-white shadow-lg transition duration-200 hover:border-forest-300 hover:shadow-xl">
                  <div className="relative h-44 w-full overflow-hidden">
                    <MotionPicture src={image} alt={title} className="h-full w-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/25 to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="rounded-full bg-forest-950/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-solar-300 backdrop-blur">
                        {tag}
                      </span>
                    </div>
                    <span className="absolute right-4 top-3 font-display text-2xl font-extrabold text-white/40">
                      {num}
                    </span>
                    <div className={`absolute bottom-3 left-4 inline-flex rounded-xl p-2.5 shadow-md ${accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-xl font-extrabold text-forest-950">{title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
                    </div>
                    <div className="mt-6">
                      <Link
                        to={to}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition duration-200 ${btnClass}`}
                      >
                        {cta}
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </HoverLiftCard>
            ))}
          </div>

          {/* Motivating Closing Banner */}
          <FadeInSection delay={0.15} className="mt-10">
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-forest-950 px-7 py-6 text-white shadow-xl sm:flex-row sm:px-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-solar-300">
                  Together for Zanzibar & Beyond
                </p>
                <p className="mt-1 font-display text-lg font-bold sm:text-xl">
                  Every step toward clean energy and conservation creates a brighter tomorrow.
                </p>
              </div>
              <Link
                to="/get-involved"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-solar-400 px-6 py-3 text-sm font-bold text-forest-950 shadow-md transition hover:-translate-y-0.5 hover:bg-solar-300"
              >
                Start Your Application
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>
    </PageTransition>
  );
}
