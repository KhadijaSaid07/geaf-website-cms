import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  Calendar,
  CheckSquare,
  ChevronDown,
  FileBarChart2,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Newspaper,
  Settings,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import logoImg from '../../assets/logo.png';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ROUTE_LABELS = {
  '/admin': 'Dashboard',
  '/admin/notifications': 'Notifications',
  '/admin/programs': 'Programs',
  '/admin/projects': 'Projects',
  '/admin/news': 'News & Updates',
  '/admin/events': 'Events',
  '/admin/resources': 'Resources & Media',
  '/admin/approvals': 'Content Approvals',
  '/admin/users': 'User Management',
  '/admin/applications': 'Volunteers, Members & Partners',
  '/admin/messages': 'Contact Messages',
  '/admin/newsletter': 'Newsletter Subscribers',
  '/admin/reports': 'PDF Reports',
  '/admin/activity-logs': 'Activity Logs',
  '/admin/settings': 'Settings & Profile',
};

export default function AdminLayout() {
  const { user, logout, isSuperAdmin, hasPerm, hasAnyPerm } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState({ count: 0, items: [] });
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/reports/notifications/')
      .then((res) => {
        if (active && res.data) setNotifications(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name || ''}`.trim()
    : user?.username || 'Administrator';

  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentPageTitle = ROUTE_LABELS[location.pathname] || 'Dashboard';

  const navGroups = [
    {
      topic: 'Menu',
      items: [
        { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, show: true, end: true },
        { to: '/admin/notifications', label: 'Notifications', Icon: Bell, show: true },
      ],
    },
    {
      topic: 'Content Management',
      items: [
        { to: '/admin/programs', label: 'Programs', Icon: Layers, show: hasPerm('manage_programs') },
        { to: '/admin/projects', label: 'Projects', Icon: FolderKanban, show: hasPerm('manage_projects') },
        { to: '/admin/news', label: 'News & Updates', Icon: Newspaper, show: hasPerm('manage_news') },
        { to: '/admin/events', label: 'Events', Icon: Calendar, show: hasPerm('manage_events') },
        { to: '/admin/resources', label: 'Resources & Media', Icon: Inbox, show: hasPerm('manage_resources') },
        {
          to: '/admin/approvals',
          label: 'Content Approvals',
          Icon: CheckSquare,
          show:
            isSuperAdmin ||
            hasAnyPerm([
              'approve_content',
              'manage_programs',
              'manage_projects',
              'manage_news',
              'manage_events',
              'manage_resources',
            ]),
        },
      ],
    },
    {
      topic: 'Users & Requests',
      items: [
        { to: '/admin/users', label: 'User Management', Icon: Shield, show: isSuperAdmin },
        { to: '/admin/applications', label: 'Volunteers, Members & Partners', Icon: Users, show: hasPerm('manage_applications') },
        { to: '/admin/messages', label: 'Contact Messages', Icon: MessageSquare, show: hasPerm('manage_messages') },
        { to: '/admin/newsletter', label: 'Newsletter Subscribers', Icon: Mail, show: hasPerm('manage_newsletter') },
      ],
    },
    {
      topic: 'Reports & Security',
      items: [
        {
          to: '/admin/reports',
          label: 'PDF Reports',
          Icon: FileBarChart2,
          show: hasAnyPerm(['view_all_reports', 'view_content_reports', 'view_communication_reports']),
        },
        { to: '/admin/activity-logs', label: 'Activity Logs', Icon: Activity, show: isSuperAdmin || hasPerm('view_activity_logs') },
        { to: '/admin/settings', label: 'Settings & Profile', Icon: Settings, show: true },
      ],
    },
  ]
    .map((group) => ({ ...group, items: group.items.filter((i) => i.show) }))
    .filter((group) => group.items.length > 0);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const SidebarContent = ({ onLinkClick }) => (
    <div className="flex h-full flex-col bg-forest-950 text-forest-100">
      {/* Crisp White Brand Header matching SUZA-style layout */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-2.5">
          <img
            src={logoImg}
            alt="Green Energy Access Foundation Official Logo"
            className="h-10 w-10 rounded-full object-contain shadow-xs ring-1 ring-forest-900/10"
          />
          <div className="leading-tight">
            <span className="block font-display text-xs font-extrabold text-forest-950">
              Green Energy
            </span>
            <span className="block text-[10px] font-semibold text-forest-700">
              Access Foundation
            </span>
          </div>
        </div>
        {onLinkClick && (
          <button
            type="button"
            onClick={onLinkClick}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-forest-900 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
        {navGroups.map((group) => (
          <div key={group.topic}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-solar-300/80">
              {group.topic}
            </p>
            <div className="space-y-1">
              {group.items.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={onLinkClick}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                      isActive
                        ? 'bg-solar-400 font-bold text-forest-950 shadow-sm'
                        : 'text-forest-100/90 hover:bg-forest-900 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Responsive Sidebar Logout Button (visible on desktop, tablet, mobile & desktop-site mode) */}
      <div className="shrink-0 border-t border-forest-800/90 p-3">
        <button
          type="button"
          onClick={() => {
            if (onLinkClick) onLinkClick();
            handleLogout();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-600/15 px-3 py-2.5 text-xs font-bold text-red-100 transition hover:bg-red-600 hover:text-white sm:text-sm"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-slate-100/80 text-slate-900 md:h-screen md:overflow-hidden">
      {/* Desktop & Mobile-Desktop-Site Collapsible Sidebar (visible from md: 768px+) */}
      {!desktopCollapsed && (
        <aside className="hidden w-60 shrink-0 border-r border-forest-900/20 shadow-md md:block md:h-full">
          <SidebarContent />
        </aside>
      )}

      {/* Small Mobile Slide-over Drawer (< 768px) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-forest-950/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative z-10 h-full w-64 max-w-[82vw] shadow-2xl"
            >
              <SidebarContent onLinkClick={() => setMobileOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell (only main scrolls; sidebar & topbar remain locked) */}
      <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-hidden">
        {/* Clean White Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile drawer toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-forest-950 transition hover:bg-forest-50 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* Desktop / Desktop-Site sidebar collapse toggle */}
            <button
              type="button"
              onClick={() => setDesktopCollapsed((prev) => !prev)}
              aria-label="Toggle sidebar"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-forest-950 transition hover:bg-forest-50 md:inline-flex"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold uppercase tracking-wide text-forest-950">
                {currentPageTitle}
              </p>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Home &gt; {currentPageTitle}
              </p>
            </div>
          </div>

          {/* Right Controls: Live Notification Bell + Profile Dropdown */}
          <div className="flex shrink-0 items-center gap-2.5">
            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                aria-label="Open notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-forest-950 transition hover:border-forest-300 hover:bg-forest-50"
              >
                <Bell className="h-5 w-5" />
                {notifications.count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                    {notifications.count > 9 ? '9+' : notifications.count}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 max-w-[88vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 bg-forest-50/70 px-4 py-3">
                      <p className="font-display text-sm font-bold text-forest-950">Notifications</p>
                      <span className="rounded-full bg-forest-900 px-2 py-0.5 text-[11px] font-bold text-solar-300">
                        {notifications.count} alert{notifications.count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                      {!notifications.items || notifications.items.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-slate-500">
                          All caught up! No pending notifications right now.
                        </p>
                      ) : (
                        notifications.items.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              if (!n.is_read) api.post('/reports/notifications/mark-read/', { ids: [n.id] }).catch(() => {});
                              navigate(n.route);
                            }}
                            className={`block w-full px-4 py-3 text-left transition hover:bg-forest-50/70 ${!n.is_read ? 'bg-solar-50/30' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-forest-950">{n.title}</span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(n.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="border-t border-slate-100 bg-slate-50 p-2 text-center">
                      <Link
                        to="/admin/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="block rounded-xl py-1.5 text-xs font-bold text-forest-900 transition hover:bg-forest-100"
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Name + Dropdown Menu */}
            <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-label="Open account menu"
              className="flex items-center gap-2.5 rounded-full border border-forest-100 bg-forest-50/70 py-1 pl-1.5 pr-3 text-left transition hover:border-forest-300"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-900 font-display text-xs font-bold text-solar-300">
                {initials}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-[140px] truncate text-xs font-bold text-forest-950">
                  {displayName}
                </span>
                <span className="block max-w-[140px] truncate text-[11px] text-forest-700">
                  {user?.role_name || 'Staff'}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 text-forest-800" />
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                >
                  <div className="border-b border-slate-100 bg-forest-50/60 px-4 py-3">
                    <p className="truncate text-sm font-bold text-forest-950">{displayName}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      to="/admin/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-forest-50"
                    >
                      <User className="h-4 w-4 text-forest-700" />
                      Profile & Security
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Area */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 md:overflow-y-auto lg:p-7">
          <Outlet />
        </main>

        {/* Clean Workspace Footer */}
        <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-[11px] text-slate-500 sm:px-6">
          <span>Copyright &copy; {new Date().getFullYear()} Green Energy Access Foundation</span>
          <span>Version 1.0.0</span>
        </footer>
      </div>
    </div>
  );
}
