import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Newspaper, Sparkles } from 'lucide-react';
import api from '../../services/api';
import {
  AnimatedWords,
  FadeInSection,
  HoverLiftCard,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

const NEWS_HERO =
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1800&q=85';

export default function NewsEventsPage() {
  const [tab, setTab] = useState('news');
  const [news, setNews] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.get('/cms/public/news/', { skipAuth: true }),
      api.get('/cms/public/events/?timing=upcoming', { skipAuth: true }),
      api.get('/cms/public/events/?timing=past', { skipAuth: true }),
    ]).then(([nRes, upRes, pastRes]) => {
      if (nRes.status === 'fulfilled') setNews(nRes.value.data?.results || nRes.value.data || []);
      if (upRes.status === 'fulfilled') setUpcomingEvents(upRes.value.data?.results || upRes.value.data || []);
      if (pastRes.status === 'fulfilled') setPastEvents(pastRes.value.data?.results || pastRes.value.data || []);
      setLoading(false);
    });
  }, []);

  return (
    <PageTransition>
      {/* Visual Hero Header */}
      <section className="relative flex min-h-[52vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={NEWS_HERO}
            alt="GEAF News, Announcements and Community Events"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Stories & Gatherings
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
              <AnimatedWords text="News & Community Events" trigger="mount" />
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Stay informed with official GEAF announcements, community stories, upcoming green workshops, and past event highlights.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Modern Pill Tabs */}
        <div className="flex flex-wrap gap-2.5 rounded-3xl border border-slate-200 bg-white p-3 shadow-soft">
          {[
            { id: 'news', label: `News & Announcements (${news.length})` },
            { id: 'upcoming', label: `Upcoming Events (${upcomingEvents.length})` },
            { id: 'past', label: `Past Events (${pastEvents.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition duration-200 ${
                tab === t.id
                  ? 'bg-forest-900 text-white shadow-sm'
                  : 'bg-forest-50 text-forest-900 hover:bg-forest-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-3xl bg-slate-100" />
            ))}
          </div>
        ) : tab === 'news' ? (
          news.length === 0 ? (
            <FadeInSection className="mt-10">
              <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 lg:grid-cols-12">
                <div className="relative min-h-[240px] lg:col-span-5">
                  <MotionPicture
                    src="https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80"
                    alt="GEAF Community Updates"
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7">
                  <Newspaper className="h-8 w-8 text-forest-700" />
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-forest-950">
                    Official News Publishing Soon
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 sm:text-base">
                    Published GEAF news articles, press releases, and community announcements will appear here automatically as they are approved.
                  </p>
                </div>
              </div>
            </FadeInSection>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <HoverLiftCard key={item.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200/80 transition hover:ring-forest-300">
                    <div className="relative h-48 bg-forest-950">
                      <MotionPicture
                        src={item.resolved_image || NEWS_HERO}
                        alt={item.title}
                        className="h-full w-full"
                      />
                      <div className="absolute left-4 top-4">
                        <StatusBadge status="published" label={item.category_display} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs font-semibold text-forest-700">
                        {item.publication_date || new Date(item.created_at).toLocaleDateString()}
                      </p>
                      <h2 className="mt-1.5 font-display text-xl font-bold text-forest-950">{item.title}</h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                        {item.excerpt || item.content}
                      </p>
                      <Link
                        to={`/news/${item.slug}`}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-950"
                      >
                        Read Full Story <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </HoverLiftCard>
              ))}
            </div>
          )
        ) : (
          (() => {
            const list = tab === 'upcoming' ? upcomingEvents : pastEvents;
            if (list.length === 0) {
              return (
                <FadeInSection className="mt-10">
                  <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft">
                    <Calendar className="mx-auto h-10 w-10 text-forest-700/70" />
                    <h2 className="mt-3 font-display text-xl font-bold text-forest-950">
                      No {tab === 'upcoming' ? 'Upcoming' : 'Past'} Events Found
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                      Check back soon or subscribe to our newsletter below to stay notified about upcoming GEAF community events.
                    </p>
                  </div>
                </FadeInSection>
              );
            }
            return (
              <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {list.map((ev) => (
                  <HoverLiftCard key={ev.id}>
                    <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200/80 transition hover:ring-forest-300">
                      <div className="relative h-48 bg-forest-950">
                        <MotionPicture
                          src={ev.resolved_image || NEWS_HERO}
                          alt={ev.title}
                          className="h-full w-full"
                        />
                        <div className="absolute left-4 top-4">
                          <StatusBadge
                            status={tab === 'upcoming' ? 'ongoing' : 'completed'}
                            label={tab === 'upcoming' ? 'Upcoming' : 'Past Event'}
                          />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-xs font-bold text-forest-700">
                          {new Date(ev.start_datetime).toLocaleString()}
                        </p>
                        <h2 className="mt-1.5 font-display text-xl font-bold text-forest-950">{ev.title}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-forest-700" /> {ev.location}
                        </p>
                        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                          {ev.description}
                        </p>
                        <Link
                          to={`/events/${ev.slug}`}
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-950"
                        >
                          Event Details <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  </HoverLiftCard>
                ))}
              </div>
            );
          })()
        )}
      </div>
    </PageTransition>
  );
}
