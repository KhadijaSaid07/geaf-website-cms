import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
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
  const settings = useSiteSettings();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const whatsappDigits = (settings.whatsapp || '+255622303897').replace(/[^0-9]/g, '');
  const instaHandle = (settings.instagram || '@greenenergyaccessfoundation').replace(/^@/, '');

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Crisp Distinct White Header with Live Scroll Progress Line */}
      <header className="fixed inset-x-0 top-0 z-50 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" onClick={() => setMenuOpen(false)} className="shrink-0">
            <BrandLogo size="md" dark={false} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 rounded-full bg-forest-50/90 px-2 py-1.5 ring-1 ring-forest-100 lg:flex"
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
                      ? 'bg-forest-900 font-semibold text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-forest-950'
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
              className="inline-flex items-center gap-2 rounded-full bg-solar-400 px-5 py-2 text-sm font-bold text-forest-950 shadow-sm transition hover:bg-solar-300"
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
            className="inline-flex items-center justify-center rounded-xl border border-forest-200 bg-forest-50 p-2 text-forest-950 lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Scroll Progress Line along bottom of Header (fills 0% -> 100% by Footer) */}
        <div className="relative h-[3.5px] w-full bg-forest-100">
          <motion.div
            style={{ scaleX }}
            className="h-full origin-left bg-gradient-to-r from-forest-700 via-emerald-500 to-solar-400"
          />
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-forest-100 bg-white shadow-xl lg:hidden"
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

      {/* Main Content starts cleanly right under the 71.5px fixed Header */}
      <main className="flex-1 pt-[72px]">
        <Outlet />
      </main>

      {/* Distinct Deep Forest Footer with Solar Yellow Top Divider */}
      <footer className="border-t-4 border-solar-400 bg-forest-950 text-forest-100">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 sm:pb-12 lg:px-8">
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
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hello Green Energy Access Foundation! I visited your official website and would like to learn more about your programs and connect with your team. Thank you!')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 underline decoration-forest-700 underline-offset-4"
                  >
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
                    <Link to={item.to} className="text-forest-200 underline decoration-forest-800 underline-offset-4">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Participation Links */}
            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Participate
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/get-involved" className="text-forest-200 underline decoration-forest-800 underline-offset-4">
                    Volunteer With Us
                  </Link>
                </li>
                <li>
                  <Link to="/get-involved?tab=membership" className="text-forest-200 underline decoration-forest-800 underline-offset-4">
                    Become a Member
                  </Link>
                </li>
                <li>
                  <Link to="/get-involved?tab=partnership" className="text-forest-200 underline decoration-forest-800 underline-offset-4">
                    Partner With GEAF
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="text-forest-200 underline decoration-forest-800 underline-offset-4">
                    Resources & Reports
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-forest-200 underline decoration-forest-800 underline-offset-4">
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
