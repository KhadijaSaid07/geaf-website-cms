import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, FolderKanban, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../../services/api';
import {
  AnimatedWords,
  FadeInSection,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

const PROJECTS_HERO =
  'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1800&q=85';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [programFilter, setProgramFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cms/public/programs/', { skipAuth: true }).then((r) => setPrograms(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (statusFilter) params.project_status = statusFilter;
    if (programFilter) params['program__slug'] = programFilter;
    if (search.trim()) params.search = search.trim();

    api
      .get('/cms/public/projects/', { params, skipAuth: true })
      .then((res) => setProjects(res.data?.results || res.data || []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [statusFilter, programFilter, search]);

  return (
    <PageTransition>
      {/* Visual Hero Header */}
      <section className="relative flex min-h-[52vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={PROJECTS_HERO}
            alt="GEAF Community Renewable Energy Projects"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Action on the Ground
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
              <AnimatedWords text="Our Community Projects" trigger="mount" />
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Track planned, ongoing, and completed GEAF initiatives powering clean energy access, climate resilience, environmental conservation, and youth leadership.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Sleek Filter Bar */}
        <FadeInSection>
          <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by title or location..."
                className="input-field rounded-full pl-10"
              />
            </div>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="input-field rounded-full"
            >
              <option value="">All Programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.slug}>{p.title}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field rounded-full"
            >
              <option value="">All Statuses</option>
              <option value="planned">Planned</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </FadeInSection>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-3xl bg-slate-100" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <FadeInSection className="mt-10">
            <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 lg:grid-cols-12">
              <div className="relative min-h-[260px] lg:col-span-5">
                <MotionPicture
                  src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80"
                  alt="Solar energy and sustainability projects"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-forest-950/80 via-forest-950/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-solar-400 px-3 py-1 text-xs font-bold text-forest-950">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified Projects Only
                  </span>
                </div>
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7">
                <FolderKanban className="h-8 w-8 text-forest-700" />
                <h2 className="mt-3 font-display text-2xl font-extrabold text-forest-950">
                  No Matching Published Projects
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Adjust your filters or check back soon as GEAF administrators publish verified planned, ongoing, and completed community projects.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/get-involved?tab=partnership" className="btn-primary rounded-full px-6 py-2.5">
                    Partner on a Project <ArrowRight className="h-4 w-4" />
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
            {projects.map((proj, idx) => (
              <FadeInSection key={proj.id} delay={idx * 0.07}>
                <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200/80 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative h-52 bg-forest-950">
                    <MotionPicture
                      src={proj.resolved_image || PROJECTS_HERO}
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
                    <h2 className="mt-1.5 font-display text-xl font-bold text-forest-950">{proj.title}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-forest-700" /> {proj.location}
                    </p>
                    {proj.start_date && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-forest-700" /> Start: {proj.start_date}
                        {proj.expected_completion_date ? ` - Target: ${proj.expected_completion_date}` : ''}
                      </p>
                    )}
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {proj.description}
                    </p>
                    <div className="mt-5">
                      <div className="flex justify-between text-xs font-semibold text-forest-900">
                        <span>Progress</span>
                        <span>{proj.progress_percentage}%</span>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-forest-100">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${proj.progress_percentage}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.85, ease: 'easeOut' }}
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
    </PageTransition>
  );
}
