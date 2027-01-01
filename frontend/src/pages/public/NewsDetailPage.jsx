import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import api from '../../services/api';
import { PageTransition } from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/cms/public/news/${slug}/`, { skipAuth: true })
      .then((res) => setArticle(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500">Loading article...</div>;
  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Article Not Found</h1>
        <Link to="/news-events" className="btn-primary mt-4">Back to News & Events</Link>
      </div>
    );
  }

  return (
    <PageTransition>
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/news-events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to News & Events
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <StatusBadge status="published" label={article.category_display} />
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {article.publication_date || new Date(article.created_at).toLocaleDateString()}
          </span>
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5" /> {article.author_name}
          </span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
          {article.title}
        </h1>
        {article.resolved_image && (
          <img
            src={article.resolved_image}
            alt={article.title}
            className="mt-6 max-h-[440px] w-full rounded-2xl object-cover shadow-card"
          />
        )}
        <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-slate-700">
          {article.content}
        </div>
      </article>
    </PageTransition>
  );
}
