import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Shared Protected Pages
import ChangePassword from './pages/ChangePassword';
import ErrorPage from './pages/ErrorPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import StoreManagement from './pages/admin/StoreManagement';
import UserDetails from './pages/admin/UserDetails';

// User Pages
import StoreListing from './pages/user/StoreListing';

// Store Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';

/**
 * Helper component that auto-forwards authenticated sessions
 * to their authorized home-page dashboard routes.
 */
const HomeRedirect = () => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Restoring session...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (currentUser.role === 'STORE_OWNER') {
    return <Navigate to="/owner/dashboard" replace />;
  } else {
    return <Navigate to="/stores" replace />;
  }
};

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Role-Protected Dashboard Shell */}
            <Route element={<DashboardLayout />}>
              
              {/* ADMIN restricted pages */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/users" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <UserManagement />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/users/:id" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <UserDetails />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/stores" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <StoreManagement />
                  </ProtectedRoute>
                } 
              />

              {/* USER (Normal) restricted pages */}
              <Route 
                path="/stores" 
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <StoreListing />
                  </ProtectedRoute>
                } 
              />

              {/* STORE_OWNER restricted pages */}
              <Route 
                path="/owner/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['STORE_OWNER']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Shared Protected settings pages (USER + STORE_OWNER) */}
              <Route 
                path="/change-password" 
                element={
                  <ProtectedRoute allowedRoles={['USER', 'STORE_OWNER']}>
                    <ChangePassword />
                  </ProtectedRoute>
                } 
              />
            </Route>

            {/* Root Landing Redirect */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Catch-all Fallback */}
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
