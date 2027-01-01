import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, LogIn, Mail, MapPin, Menu, MessageCircle, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import NewsletterBox from './NewsletterBox';
import WhatsAppChatButton from './WhatsAppChatButton';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/programs', label: 'Programs' },
  { to: '/projects', label: 'Projects' },
  { to: '/news-events', label: 'News & Events' },
  { to: '/resources', label: 'Resources' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const settings = useSiteSettings();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappDigits = (settings.whatsapp || '+255622303897').replace(/[^0-9]/g, '');
  const instaHandle = (settings.instagram || '@greenenergyaccessfoundation').replace(/^@/, '');
  const transparentHeader = isHome && !scrolled && !menuOpen;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Modern Floating / Adaptive Header (No Top Contact Bar) */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          transparentHeader
            ? 'bg-gradient-to-b from-forest-950/80 to-transparent py-4'
            : 'border-b border-forest-100/80 bg-white/95 py-2.5 shadow-sm backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" onClick={() => setMenuOpen(false)} className="shrink-0">
            <BrandLogo size="md" dark={transparentHeader} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className={`hidden items-center gap-1 rounded-full px-2 py-1.5 lg:flex ${
              transparentHeader
                ? 'border border-white/15 bg-white/10 backdrop-blur-md'
                : 'bg-forest-50/70'
            }`}
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? transparentHeader
                        ? 'bg-solar-400 font-semibold text-forest-950'
                        : 'bg-forest-900 font-semibold text-white'
                      : transparentHeader
                      ? 'text-white/90'
                      : 'text-slate-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Action: Clean Login Button */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/login"
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                transparentHeader
                  ? 'bg-solar-400 text-forest-950 shadow-md'
                  : 'bg-forest-900 text-white shadow-sm'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex items-center justify-center rounded-xl p-2 lg:hidden ${
              transparentHeader
                ? 'border border-white/25 bg-white/10 text-white backdrop-blur'
                : 'border border-forest-200 bg-white text-forest-900'
            }`}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-2 overflow-hidden border-t border-forest-100 bg-white shadow-xl lg:hidden"
              aria-label="Mobile navigation"
            >
              <div className="space-y-1 px-4 py-4">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive ? 'bg-forest-900 text-white' : 'text-slate-700'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-solar-400 px-4 py-2.5 text-sm font-bold text-forest-950"
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </Link>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content (add top padding on non-home pages so fixed header never overlaps) */}
      <main className={`flex-1 ${isHome ? '' : 'pt-20'}`}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-forest-950 text-forest-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Contact */}
            <div className="lg:col-span-4">
              <BrandLogo size="lg" dark />
              <p className="mt-4 text-sm font-medium text-solar-300">{settings.slogan}</p>
              <p className="mt-2 text-sm leading-relaxed text-forest-200/90">
                Dedicated to advancing Green Energy, Climate Change resilience, Environmental Conservation, and Youth Empowerment from Bububu, Zanzibar, Tanzania.
              </p>
              <div className="mt-5 space-y-2.5 text-sm text-forest-200">
                <p>
                  <Link to="/contact" className="inline-flex items-start gap-2 underline decoration-forest-700 underline-offset-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-solar-400" />
                    <span>{settings.location}</span>
                  </Link>
                </p>
                <p>
                  <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 break-all underline decoration-forest-700 underline-offset-4">
                    <Mail className="h-4 w-4 shrink-0 text-solar-400" />
                    <span>{settings.email}</span>
                  </a>
                </p>
                <p>
                  <a href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hello Green Energy Access Foundation! I visited your official website and would like to learn more about your programs and connect with your team. Thank you!')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline decoration-forest-700 underline-offset-4">
                    <MessageCircle className="h-4 w-4 shrink-0 text-solar-400" />
                    <span>WhatsApp: {settings.whatsapp}</span>
                  </a>
                </p>
                <p>
                  <a href={`https://instagram.com/${instaHandle}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 underline decoration-forest-700 underline-offset-4">
                    <Instagram className="h-4 w-4 shrink-0 text-solar-400" />
                    <span>Instagram: {settings.instagram}</span>
                  </a>
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Explore
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_LINKS.slice(0, 5).map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-forest-200">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Participation & Legal Links */}
            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Participate
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/get-involved" className="text-forest-200">
                    Volunteer With Us
                  </Link>
                </li>
                <li>
                  <Link to="/get-involved?tab=membership" className="text-forest-200">
                    Become a Member
                  </Link>
                </li>
                <li>
                  <Link to="/get-involved?tab=partnership" className="text-forest-200">
                    Partner With GEAF
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="text-forest-200">
                    Resources & Reports
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-forest-200">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-4">
              <NewsletterBox compact />
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-800 pt-6 text-xs text-forest-300 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} {settings.organization_name}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/terms-of-service" className="text-forest-200 underline underline-offset-4">
                Terms of Service
              </Link>
              <Link to="/privacy-policy" className="text-forest-200 underline underline-offset-4">
                Privacy Policy
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-forest-700 bg-forest-900 px-3.5 py-1.5 font-semibold text-white"
              >
                <LogIn className="h-3.5 w-3.5 text-solar-400" />
                Login
              </Link>
            </div>
          </div>
        </div>
      </footer>
      {/* Floating Direct WhatsApp Chat Button */}
      <WhatsAppChatButton />
    </div>
  );
}
