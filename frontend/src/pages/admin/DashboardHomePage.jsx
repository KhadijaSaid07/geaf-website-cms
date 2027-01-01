import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileBarChart2,
  FolderKanban,
  Handshake,
  LogIn,
  Mail,
  MessageSquare,
  Shield,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import ToastBanner from '../../components/common/ToastBanner';

function StatCard({ label, value, subtitle, Icon, badgeBg = 'bg-forest-100 text-forest-800', to }) {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-forest-400 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-forest-950">{value ?? 0}</p>
        </div>
        <div className={`rounded-2xl p-3 transition-transform duration-200 group-hover:scale-105 ${badgeBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle && (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-forest-700 group-hover:text-forest-950">
          <span>{subtitle}</span>
          {to && <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />}
        </div>
      )}
    </motion.div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

function getActivityIcon(action) {
  if (action === 'login' || action === 'logout' || action === 'login_failed') return LogIn;
  if (action === 'report_generate') return FileBarChart2;
  if (action === 'user_manage' || action === 'permission_change') return Shield;
  return Activity;
}

export default function DashboardHomePage() {
  const { user, isSuperAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    api
      .get('/reports/dashboard-stats/')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleQuickPdfDownload = async () => {
    setBanner(null);
    setDownloadingPdf(true);
    try {
      const category = isSuperAdmin
        ? 'all'
        : user?.role_code === 'content_admin'
        ? 'programs_projects'
        : 'applications';
      const res = await api.get('/reports/pdf/', {
        params: { category, period: 'all' },
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `GEAF_${category}_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1500);
      setBanner({ type: 'success', text: 'PDF report downloaded successfully!' });
    } catch (err) {
      let msg = 'Unable to download PDF report. Please check your backend connection.';
      if (err?.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text);
          if (parsed.detail) msg = parsed.detail;
        } catch {
          // keep fallback
        }
      } else {
        msg = extractErrorMessage(err, msg);
      }
      setBanner({ type: 'error', text: msg });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const firstName = user?.first_name || user?.username || 'Leader';
  const roleCode = user?.role_code;

  const motivationText =
    roleCode === 'content_admin'
      ? 'Every verified story, project milestone, and program update you publish inspires communities across Zanzibar to embrace clean energy and protect nature.'
      : roleCode === 'communication_admin'
      ? 'Every volunteer, member, and partner you welcome strengthens GEAF’s mission to power communities and build a greener future.'
      : 'Your leadership keeps GEAF transparent, accountable, and impactful - powering communities and protecting nature every single day.';

  return (
    <div className="space-y-7">
      {/* Motivating Executive Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-6 text-white shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-solar-400/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-solar-400/40 bg-solar-400/15 px-3.5 py-1 text-xs font-bold text-solar-300">
              <Sparkles className="h-3.5 w-3.5" />
              Powering Communities, Protecting Nature
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-forest-100/95 sm:text-base">
              {motivationText}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={handleQuickPdfDownload}
              className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-5 py-2.5 text-sm font-bold text-forest-950 shadow-md transition hover:bg-solar-300 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              {downloadingPdf ? 'Generating PDF...' : 'Download PDF Report'}
            </button>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <FileBarChart2 className="h-4 w-4" />
              View All Reports
            </Link>
          </div>
        </div>
      </motion.section>

      {banner && <ToastBanner type={banner.type} message={banner.text} onClose={() => setBanner(null)} />}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          {/* Programs & Projects - 3 Cards Per Row */}
          {stats?.projects && (
            <section>
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-600">
                Programs, Projects & Content Impact
              </h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  label="Total Projects"
                  value={stats.projects.total}
                  subtitle={`${stats.projects.published || 0} published live`}
                  Icon={FolderKanban}
                  to="/admin/projects"
                />
                <StatCard
                  label="Ongoing Projects"
                  value={stats.projects.ongoing}
                  subtitle="Currently active in communities"
                  Icon={Clock}
                  badgeBg="bg-sky-100 text-sky-800"
                  to="/admin/projects"
                />
                <StatCard
                  label="Completed Projects"
                  value={stats.projects.completed}
                  subtitle={`${stats.projects.planned || 0} planned initiatives`}
                  Icon={CheckCircle2}
                  badgeBg="bg-emerald-100 text-emerald-800"
                  to="/admin/projects"
                />
                <StatCard
                  label="GEAF Programs"
                  value={stats.content?.programs}
                  subtitle="Manage core program pillars"
                  Icon={Sparkles}
                  badgeBg="bg-forest-100 text-forest-800"
                  to="/admin/programs"
                />
                <StatCard
                  label="Upcoming Events"
                  value={stats.content?.upcoming_events}
                  subtitle={`${stats.content?.news_articles || 0} news articles`}
                  Icon={Calendar}
                  badgeBg="bg-solar-100 text-forest-950"
                  to="/admin/events"
                />
                <StatCard
                  label="Pending Approvals"
                  value={stats.content?.pending_approvals}
                  subtitle="Content awaiting review"
                  Icon={Clock}
                  badgeBg="bg-amber-100 text-amber-800"
                  to="/admin/approvals"
                />
              </div>
            </section>
          )}

          {/* Applications & Communications - 3 Cards Per Row */}
          {stats?.communications && (
            <section>
              <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-slate-600">
                Community Engagement & Communications
              </h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                  label="Pending Applications"
                  value={stats.communications.pending_applications}
                  subtitle="Awaiting timely review"
                  Icon={Clock}
                  badgeBg="bg-amber-100 text-amber-800"
                  to="/admin/applications"
                />
                <StatCard
                  label="Volunteer Applications"
                  value={stats.communications.volunteer_applications}
                  subtitle={`${stats.communications.volunteer_pending || 0} pending review`}
                  Icon={Users}
                  to="/admin/applications"
                />
                <StatCard
                  label="Membership Applications"
                  value={stats.communications.membership_applications}
                  subtitle={`${stats.communications.membership_pending || 0} pending review`}
                  Icon={UserPlus}
                  badgeBg="bg-emerald-100 text-emerald-800"
                  to="/admin/applications"
                />
                <StatCard
                  label="Partnership Inquiries"
                  value={stats.communications.partnership_inquiries}
                  subtitle={`${stats.communications.partnership_pending || 0} pending review`}
                  Icon={Handshake}
                  badgeBg="bg-sky-100 text-sky-800"
                  to="/admin/applications"
                />
                <StatCard
                  label="Unread Messages"
                  value={stats.communications.unread_messages}
                  subtitle={`${stats.communications.total_messages || 0} total messages`}
                  Icon={MessageSquare}
                  badgeBg="bg-red-100 text-red-800"
                  to="/admin/messages"
                />
                <StatCard
                  label="Active Subscribers"
                  value={stats.communications.active_subscribers}
                  subtitle="GEAF newsletter community"
                  Icon={Mail}
                  badgeBg="bg-forest-100 text-forest-800"
                  to="/admin/newsletter"
                />
              </div>
            </section>
          )}

          {/* Redesigned Modern Recent Activity Timeline (Super Admin) */}
          {isSuperAdmin && stats?.recent_activities && (
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-forest-50 to-white px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-forest-900 p-2.5 text-solar-300 shadow-sm">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-extrabold text-forest-950">
                      Recent Administrative Activity
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live audit timeline of recent staff actions across GEAF
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/activity-logs"
                  className="inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-white px-4 py-1.5 text-xs font-bold text-forest-900 transition hover:bg-forest-900 hover:text-white"
                >
                  Open Full Audit Log <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="p-4 sm:p-6">
                {stats.recent_activities.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">No administrative activity recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {stats.recent_activities.map((item) => {
                      const ActIcon = getActivityIcon(item.action);
                      const initial = (item.username || 'A').slice(0, 1).toUpperCase();
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 transition duration-200 hover:border-forest-200 hover:bg-forest-50/50 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-900 font-display text-xs font-bold text-solar-300 shadow-xs">
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display text-sm font-bold text-forest-950">
                                  {item.username}
                                </span>
                                <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-forest-800 ring-1 ring-slate-200">
                                  {item.module}
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
                            <StatusBadge status={item.action} />
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500">
                              <ActIcon className="h-3.5 w-3.5 text-forest-700" />
                              {new Date(item.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
