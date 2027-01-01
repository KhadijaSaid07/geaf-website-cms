import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/api';
import ToastBanner from '../../components/common/ToastBanner';
import logoImg from '../../assets/logo.png';

function getRoleLandingRoute(user, requestedPath) {
  if (requestedPath && requestedPath.startsWith('/admin') && requestedPath !== '/admin/login') {
    return requestedPath;
  }
  const roleCode = user?.role_code;
  if (roleCode === 'content_admin') return '/admin/projects';
  if (roleCode === 'communication_admin') return '/admin/applications';
  return '/admin';
}

export default function AdminLoginPage() {
  const { login, sessionExpiredNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedFrom = location.state?.from?.pathname;

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    clearSessionNotice();
    setSubmitting(true);
    try {
      const loggedInUser = await login({
        identifier: identifier.trim(),
        password,
        remember_me: rememberMe,
      });
      const destination = getRoleLandingRoute(loggedInUser, requestedFrom);
      navigate(destination, { replace: true });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Invalid credentials. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-forest-950 px-4 py-10">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 20, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=80)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-forest-950/90 via-forest-900/85 to-forest-950/90" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-white p-7 shadow-2xl sm:p-9"
      >
        <div className="text-center">
          <img
            src={logoImg}
            alt="GEAF Official Logo"
            className="mx-auto h-20 w-20 rounded-full bg-white p-1 shadow-md ring-2 ring-forest-100"
          />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">
            Login
          </h1>
          <p className="mt-1 text-xs font-medium text-forest-700">
            Green Energy Access Foundation
          </p>
        </div>

        {sessionExpiredNotice && (
          <div className="mt-5">
            <ToastBanner
              type="info"
              message="Your session expired. Please sign in again."
              onClose={clearSessionNotice}
            />
          </div>
        )}

        {errorMsg && (
          <div className="mt-5">
            <ToastBanner type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-identifier" className="mb-1 block text-xs font-semibold text-slate-700">
              Username or Email
            </label>
            <input
              id="admin-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter your username or email"
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-slate-500"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="font-semibold text-forest-800 underline">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <Lock className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link to="/" className="inline-flex items-center gap-1 font-medium text-forest-800">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Activity Logged
          </span>
        </div>
      </motion.div>
    </div>
  );
}
