import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, requiredPerm, requiredAnyPerm, superAdminOnly = false }) {
  const { isAuthenticated, loading, isSuperAdmin, hasPerm, hasAnyPerm } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-forest-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-forest-200 border-t-forest-800" />
          <p className="mt-3 text-sm font-medium text-forest-900">Verifying administrative session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (superAdminOnly && !isSuperAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (requiredPerm && !hasPerm(requiredPerm)) {
    return <Navigate to="/admin" replace />;
  }

  if (requiredAnyPerm && !hasAnyPerm(requiredAnyPerm)) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
