import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import api from '../../services/api';
import { PageTransition } from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

export default function EventDetailPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/cms/public/events/${slug}/`, { skipAuth: true })
      .then((res) => setEvent(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500">Loading event...</div>;
  if (!event) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Event Not Found</h1>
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
        <div className="mt-5">
          <StatusBadge
            status={event.is_upcoming ? 'ongoing' : 'completed'}
            label={event.is_upcoming ? 'Upcoming Event' : 'Past Event'}
          />
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-forest-950 sm:text-4xl">
          {event.title}
        </h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-forest-700" />
            {new Date(event.start_datetime).toLocaleString()}
            {event.end_datetime ? ` - ${new Date(event.end_datetime).toLocaleString()}` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-forest-700" /> {event.location}
          </span>
        </div>
        {event.resolved_image && (
          <img
            src={event.resolved_image}
            alt={event.title}
            className="mt-6 max-h-[420px] w-full rounded-2xl object-cover shadow-card"
          />
        )}
        <div className="card-surface mt-8 p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-forest-950">Event Details</h2>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
            {event.description}
          </p>
          {event.registration_info && (
            <div className="mt-6 rounded-xl bg-forest-50 p-4 text-sm text-forest-900">
              <strong className="block font-semibold">Participation & Registration Info</strong>
              <p className="mt-1 whitespace-pre-line">{event.registration_info}</p>
            </div>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
