import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Search,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import {
  AnimatedWords,
  FadeInSection,
  HoverLiftCard,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import StatusBadge from '../../components/common/StatusBadge';

const CATEGORIES = [
  { value: '', label: 'All Resources' },
  { value: 'report', label: 'Reports' },
  { value: 'publication', label: 'Publications' },
  { value: 'document', label: 'Documents' },
  { value: 'photo', label: 'Photos' },
  { value: 'video', label: 'Videos' },
  { value: 'other', label: 'Other' },
];

const RESOURCE_HERO =
  'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1800&q=85';

export default function ResourcesPage() {
  const [resources, setResources] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search.trim()) params.search = search.trim();
    api
      .get('/cms/public/resources/', { params, skipAuth: true })
      .then((res) => setResources(res.data?.results || res.data || []))
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
  }, [category, search]);

  const handleDownload = async (resItem) => {
    if (resItem.allow_download) {
      api
        .post(`/cms/public/resources/${resItem.slug}/track-download/`, {}, { skipAuth: true })
        .catch(() => {});
    }
    if (resItem.file_url) {
      window.open(resItem.file_url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <PageTransition>
      {/* Modern Visual Hero Header */}
      <section className="relative flex min-h-[52vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src={RESOURCE_HERO}
            alt="GEAF Knowledge Library and Publications"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Knowledge Hub
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
              <AnimatedWords text="Resources & Publications" trigger="mount" />
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Access official GEAF reports, research publications, policy documents, photo stories, and educational videos supporting sustainable communities.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Sleek Filter & Search Bar */}
        <FadeInSection>
          <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition duration-200 ${
                    category === c.value
                      ? 'bg-forest-900 text-white shadow-sm'
                      : 'bg-forest-50 text-forest-900 hover:bg-forest-100'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports, documents..."
                className="input-field rounded-full pl-10"
              />
            </div>
          </div>
        </FadeInSection>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-3xl bg-slate-100" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <FadeInSection className="mt-10">
            <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/80 lg:grid-cols-12">
              <div className="relative min-h-[260px] lg:col-span-5">
                <MotionPicture
                  src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80"
                  alt="Environmental conservation and sustainability reports"
                  className="h-full w-full"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-forest-950/80 via-forest-950/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-solar-400 px-3 py-1 text-xs font-bold text-forest-950">
                    <BookOpen className="h-3.5 w-3.5" /> Open Knowledge
                  </span>
                </div>
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-7">
                <div className="inline-flex w-fit rounded-2xl bg-forest-50 p-3 text-forest-800">
                  <FolderOpen className="h-6 w-6" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-forest-950">
                  Approved Resources Publishing Soon
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  GEAF shares only verified organizational reports, publications, documents, photos, and videos. As approved resources are uploaded in the CMS, they will become immediately available to view and download here.
                </p>
              </div>
            </div>
          </FadeInSection>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((item) => {
              const Icon =
                item.category === 'photo'
                  ? ImageIcon
                  : item.category === 'video'
                  ? Film
                  : FileText;
              return (
                <HoverLiftCard key={item.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft transition hover:border-forest-300 hover:shadow-lg">
                    {item.resolved_thumbnail ? (
                      <MotionPicture
                        src={item.resolved_thumbnail}
                        alt={item.title}
                        className="h-44 w-full"
                      />
                    ) : (
                      <div className="flex h-32 items-center justify-between bg-gradient-to-br from-forest-900 to-forest-950 px-6 text-white">
                        <div className="rounded-2xl bg-white/10 p-3 text-solar-300">
                          <Icon className="h-7 w-7" />
                        </div>
                        <StatusBadge status="published" label={item.category_display} />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-forest-700">{item.category_display}</span>
                        <span>{item.download_count} downloads</span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-forest-950">
                        {item.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                      {item.file_url && (
                        <div className="mt-5">
                          <button
                            type="button"
                            onClick={() => handleDownload(item)}
                            className="btn-primary w-full rounded-full"
                          >
                            {item.allow_download ? (
                              <>
                                <Download className="h-4 w-4" /> View / Download
                              </>
                            ) : (
                              <>
                                <ExternalLink className="h-4 w-4" /> Open Resource
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                </HoverLiftCard>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
