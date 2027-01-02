import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Leaf, Sun, TreePine, Users } from 'lucide-react';
import api from '../../services/api';
import {
  AnimatedWords,
  HoverLiftCard,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import youthEmpowermentTzImg from '../../assets/youth-empowerment-tz.jpg';

const MODEST_YOUTH_IMAGE = youthEmpowermentTzImg;

function resolveProgramImage(url) {
  if (!url) return 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80';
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

const PROGRAM_ICONS = {
  'green-energy': Sun,
  'climate-change': Compass,
  'environmental-conservation': TreePine,
  'youth-empowerment': Users,
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/cms/public/programs/', { skipAuth: true })
      .then((res) => setPrograms(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <section className="relative overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=80"
            alt="GEAF Renewable Energy and Conservation Programs"
            className="h-full w-full opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/60" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-solar-300">
            What We Do
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            <AnimatedWords text="Our Programs" trigger="mount" />
          </h1>
          <p className="mt-3 max-w-2xl text-base text-forest-100">
            GEAF drives community sustainability across four main program areas: Green Energy, Climate Change, Environmental Conservation, and Youth Empowerment.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        {loading ? (
          <p className="text-sm text-slate-500">Loading programs...</p>
        ) : (
          programs.map((program, idx) => {
            const Icon = PROGRAM_ICONS[program.slug] || Leaf;
            const reversed = idx % 2 === 1;
            return (
              <HoverLiftCard key={program.id}>
                <div className="group grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 transition hover:ring-forest-300 lg:grid-cols-12">
                  <div className={`relative min-h-[280px] lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                    <MotionPicture
                      src={resolveProgramImage(program.resolved_image)}
                      alt={program.title}
                      className="h-full w-full"
                    />
                    <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-forest-950/85 px-3.5 py-1.5 text-xs font-bold text-solar-300 backdrop-blur">
                      <Icon className="h-4 w-4" />
                      <span>Program {String(idx + 1).padStart(2, '0')}</span>
                    </div>
                  </div>

                  <div className={`flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 ${reversed ? 'lg:order-1' : ''}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-2xl font-extrabold text-forest-950 sm:text-3xl">
                        {program.title}
                      </h2>
                      <span className="rounded-full bg-forest-50 px-3.5 py-1 text-xs font-bold text-forest-800">
                        {program.projects_count || 0} Projects
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                      {program.description}
                    </p>

                    {Array.isArray(program.objectives) && program.objectives.length > 0 && (
                      <div className="mt-5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-forest-800">
                          Key Objectives
                        </h3>
                        <ul className="mt-2.5 space-y-2">
                          {program.objectives.slice(0, 3).map((obj, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-7">
                      <Link to={`/programs/${program.slug}`} className="btn-primary rounded-full px-6 py-2.5">
                        View Program Details
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </HoverLiftCard>
            );
          })
        )}
      </div>
    </PageTransition>
  );
}
