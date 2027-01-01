import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Calendar, MapPin } from 'lucide-react';
import api from '../../services/api';
import { PageTransition } from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/cms/public/projects/${slug}/`, { skipAuth: true })
      .then((res) => setProject(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-slate-500">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Project Not Found</h1>
        <Link to="/projects" className="btn-primary mt-4">Back to Projects</Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <section className="bg-forest-950 py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-solar-300 hover:underline">
            <ArrowLeft className="h-4 w-4" /> All Projects
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={project.project_status} label={project.project_status_display} />
            <span className="text-xs font-semibold text-forest-200">{project.program_title}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{project.title}</h1>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-forest-200">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-solar-400" /> {project.location}
            </span>
            {project.start_date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-solar-400" /> Start: {project.start_date}
              </span>
            )}
            {project.expected_completion_date && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-solar-400" /> Expected Completion: {project.expected_completion_date}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        {project.resolved_image && (
          <img
            src={project.resolved_image}
            alt={project.title}
            className="max-h-[420px] w-full rounded-2xl object-cover shadow-card"
          />
        )}

        <div className="card-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-forest-950">Project Progress</h2>
            <span className="font-display text-2xl font-extrabold text-forest-800">
              {project.progress_percentage}%
            </span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-forest-100">
            <div
              className="h-full rounded-full bg-forest-700 transition-all"
              style={{ width: `${project.progress_percentage}%` }}
            />
          </div>
          {project.progress_notes && (
            <p className="mt-4 whitespace-pre-line text-sm text-slate-600">{project.progress_notes}</p>
          )}
        </div>

        <div className="card-surface p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-forest-950">Project Description</h2>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
            {project.description}
          </p>
        </div>

        {project.achievements && (
          <div className="rounded-2xl border border-forest-200 bg-forest-50 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-forest-950">
              <Award className="h-5 w-5 text-forest-700" />
              Verified Achievements
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {project.achievements}
            </p>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
