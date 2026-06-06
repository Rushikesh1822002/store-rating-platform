import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route protector component checking authentication and role-based permissions.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, loading } = useAuth();

  // Show page loader while restoring session from localStorage
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Authenticating session...</p>
      </div>
    );
  }

  // If not logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // If role is not allowed, redirect to correct default page for their role
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    console.warn(`Unauthorized access attempt. Role: ${currentUser.role}`);
    
    if (currentUser.role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (currentUser.role === 'STORE_OWNER') {
      return <Navigate to="/owner/dashboard" replace />;
    } else {
      return <Navigate to="/stores" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
