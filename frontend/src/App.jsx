import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

// Public Layout & Pages
import PublicLayout from './components/public/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ProgramsPage from './pages/public/ProgramsPage';
import ProgramDetailPage from './pages/public/ProgramDetailPage';
import ProjectsPage from './pages/public/ProjectsPage';
import ProjectDetailPage from './pages/public/ProjectDetailPage';
import NewsEventsPage from './pages/public/NewsEventsPage';
import NewsDetailPage from './pages/public/NewsDetailPage';
import EventDetailPage from './pages/public/EventDetailPage';
import GetInvolvedPage from './pages/public/GetInvolvedPage';
import ResourcesPage from './pages/public/ResourcesPage';
import ContactPage from './pages/public/ContactPage';
import NewsletterActionPage from './pages/public/NewsletterActionPage';
import TermsOfServicePage from './pages/public/TermsOfServicePage';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';

// Auth & Dashboard Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import ForgotPasswordPage from './pages/admin/ForgotPasswordPage';
import ResetPasswordPage from './pages/admin/ResetPasswordPage';
import AdminLayout from './pages/admin/AdminLayout';
import DashboardHomePage from './pages/admin/DashboardHomePage';
import PagesManagerPage from './pages/admin/PagesManagerPage';
import ProgramsManagerPage from './pages/admin/ProgramsManagerPage';
import ProjectsManagerPage from './pages/admin/ProjectsManagerPage';
import NewsManagerPage from './pages/admin/NewsManagerPage';
import EventsManagerPage from './pages/admin/EventsManagerPage';
import ResourcesManagerPage from './pages/admin/ResourcesManagerPage';
import ApprovalsPage from './pages/admin/ApprovalsPage';
import ApplicationsPage from './pages/admin/ApplicationsPage';
import MessagesPage from './pages/admin/MessagesPage';
import NewsletterAdminPage from './pages/admin/NewsletterAdminPage';
import ReportsPage from './pages/admin/ReportsPage';
import UsersRolesPage from './pages/admin/UsersRolesPage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';
import NotificationsPage from './pages/admin/NotificationsPage';
import SettingsPage from './pages/admin/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/programs/:slug" element={<ProgramDetailPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/news-events" element={<NewsEventsPage />} />
            <Route path="/news/:slug" element={<NewsDetailPage />} />
            <Route path="/events/:slug" element={<EventDetailPage />} />
            <Route path="/get-involved" element={<GetInvolvedPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/newsletter/confirm" element={<NewsletterActionPage mode="confirm" />} />
            <Route path="/newsletter/unsubscribe" element={<NewsletterActionPage mode="unsubscribe" />} />
          </Route>

          {/* Unified Login & Password Reset Routes (role-based redirect on sign-in) */}
          <Route path="/login" element={<AdminLoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          {/* Backward-compatible aliases */}
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          <Route path="/admin/forgot-password" element={<Navigate to="/forgot-password" replace />} />
          <Route path="/admin/reset-password" element={<Navigate to="/reset-password" replace />} />

          {/* Protected Role-Based Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHomePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route
              path="pages"
              element={
                <ProtectedRoute requiredPerm="manage_pages">
                  <PagesManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="programs"
              element={
                <ProtectedRoute requiredPerm="manage_programs">
                  <ProgramsManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="projects"
              element={
                <ProtectedRoute requiredPerm="manage_projects">
                  <ProjectsManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="news"
              element={
                <ProtectedRoute requiredPerm="manage_news">
                  <NewsManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="events"
              element={
                <ProtectedRoute requiredPerm="manage_events">
                  <EventsManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="resources"
              element={
                <ProtectedRoute requiredPerm="manage_resources">
                  <ResourcesManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="approvals"
              element={
                <ProtectedRoute
                  requiredAnyPerm={[
                    'approve_content',
                    'manage_pages',
                    'manage_programs',
                    'manage_projects',
                    'manage_news',
                    'manage_events',
                    'manage_resources',
                  ]}
                >
                  <ApprovalsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="applications"
              element={
                <ProtectedRoute requiredPerm="manage_applications">
                  <ApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="messages"
              element={
                <ProtectedRoute requiredPerm="manage_messages">
                  <MessagesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="newsletter"
              element={
                <ProtectedRoute requiredPerm="manage_newsletter">
                  <NewsletterAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="reports"
              element={
                <ProtectedRoute
                  requiredAnyPerm={[
                    'view_all_reports',
                    'view_content_reports',
                    'view_communication_reports',
                  ]}
                >
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute superAdminOnly>
                  <UsersRolesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="activity-logs"
              element={
                <ProtectedRoute requiredPerm="view_activity_logs">
                  <ActivityLogsPage />
                </ProtectedRoute>
              }
            />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}
