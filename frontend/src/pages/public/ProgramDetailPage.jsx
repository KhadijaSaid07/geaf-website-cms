import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import api from '../../services/api';
import { AnimatedWords, MotionPicture, PageTransition } from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';
import youthEmpowermentTzImg from '../../assets/youth-empowerment-tz.jpg';

const MODEST_YOUTH_IMAGE = youthEmpowermentTzImg;

function resolveProgramHero(url) {
  if (!url) return '';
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

export default function ProgramDetailPage() {
  const { slug } = useParams();
  const [program, setProgram] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get(`/cms/public/programs/${slug}/`, { skipAuth: true }),
      api.get(`/cms/public/projects/?program__slug=${slug}`, { skipAuth: true }),
    ]).then(([progRes, projRes]) => {
      if (progRes.status === 'fulfilled') setProgram(progRes.value.data);
      if (projRes.status === 'fulfilled') setProjects(projRes.value.data?.results || projRes.value.data || []);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-slate-500">Loading program details...</div>;
  }

  if (!program) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Program Not Found</h1>
        <Link to="/programs" className="btn-primary mt-4">Back to Programs</Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <section className="relative overflow-hidden bg-forest-950 py-16 text-white">
        {program.resolved_image && (
          <div className="absolute inset-0">
            <MotionPicture
              src={resolveProgramHero(program.resolved_image)}
              alt={program.title}
              className="h-full w-full opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/75 to-forest-900/60" />
          </div>
        )}
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link to="/programs" className="inline-flex items-center gap-1.5 text-sm text-solar-300 hover:underline">
            <ArrowLeft className="h-4 w-4" /> All Programs
          </Link>
          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
            <AnimatedWords text={program.title} trigger="mount" />
          </h1>
          <p className="mt-3 text-base text-forest-100">{program.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="card-surface p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-forest-950">Program Overview</h2>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
            {program.description}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card-surface p-6">
            <h3 className="font-display text-lg font-bold text-forest-950">Objectives</h3>
            <ul className="mt-3 space-y-2.5">
              {(program.objectives || []).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-surface p-6">
            <h3 className="font-display text-lg font-bold text-forest-950">Core Activities</h3>
            <ul className="mt-3 space-y-2.5">
              {(program.activities || []).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-solar-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-forest-950">Related Projects</h2>
          {projects.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              No published projects are currently linked to this program yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.slug}`}
                  className="card-surface block p-5 transition hover:border-forest-400"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={p.project_status} label={p.project_status_display} />
                    <span className="text-xs font-semibold text-forest-800">{p.progress_percentage}%</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-forest-950">{p.title}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {p.location}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest-800">
                    View details <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
