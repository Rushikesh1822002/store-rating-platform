import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertOctagon } from 'lucide-react';

const ErrorPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else if (currentUser.role === 'STORE_OWNER') {
      navigate('/owner/dashboard');
    } else {
      navigate('/stores');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '70vh', 
      textAlign: 'center', 
      padding: '2rem' 
    }}>
      <AlertOctagon size={64} color="var(--danger)" style={{ marginBottom: '1.5rem' }} />
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>404 - Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', marginBottom: '2rem', fontSize: '1rem' }}>
        The page you requested does not exist, or you do not have sufficient permissions to view it.
      </p>
      <button onClick={handleGoHome} className="btn btn-primary" style={{ width: 'auto', padding: '0.75rem 2rem' }}>
        Go back to Safety
      </button>
    </div>
  );
};

export default ErrorPage;
