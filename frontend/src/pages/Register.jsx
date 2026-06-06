import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { validateName, validateEmail, validateAddress, validatePassword } from '../utils/validation';
import { Eye, EyeOff, User, Mail, MapPin, Lock } from 'lucide-react';

const Register = () => {
  const { register, currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (currentUser.role === 'STORE_OWNER') {
        navigate('/owner/dashboard', { replace: true });
      } else {
        navigate('/stores', { replace: true });
      }
    }
  }, [currentUser, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    // Validate inputs
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const addressErr = validateAddress(address);
    const passwordErr = validatePassword(password);

    if (nameErr || emailErr || addressErr || passwordErr) {
      setErrors({
        name: nameErr,
        email: emailErr,
        address: addressErr,
        password: passwordErr
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name, email, address, password);
      showToast('Registration successful! Welcome to the Store Rating Platform.', 'success');
      navigate('/stores');
    } catch (error) {
      console.error(error);
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setErrors(serverErrors);
      } else {
        const message = error.response?.data?.message || 'An error occurred during registration. Please try again.';
        showToast(message, 'danger');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* SaaS Floating Shapes */}
      <div className="auth-shape auth-shape-1"></div>
      <div className="auth-shape auth-shape-2"></div>

      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-header">
          <h1>Join StoreRating</h1>
          <p>Create an account to browse and rate local stores</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User 
                size={16} 
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
              />
              <input
                id="name"
                type="text"
                className={`input-control ${errors.name ? 'input-error' : ''}`}
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Minimum 20 characters"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail 
                size={16} 
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
              />
              <input
                id="email"
                type="email"
                className={`input-control ${errors.email ? 'input-error' : ''}`}
                style={{ paddingLeft: '2.5rem' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <div style={{ position: 'relative' }}>
              <MapPin 
                size={16} 
                style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} 
              />
              <textarea
                id="address"
                className={`input-control ${errors.address ? 'input-error' : ''}`}
                style={{ paddingLeft: '2.5rem', minHeight: '80px', resize: 'vertical' }}
                placeholder="Maximum 400 characters"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock 
                size={16} 
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={`input-control ${errors.password ? 'input-error' : ''}`}
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                placeholder="8-16 chars, 1 uppercase, 1 special char"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
              />
              <button
                type="button"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                onClick={() => setShowPassword(!showPassword)}
                disabled={isSubmitting}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <div className="spinner"></div> : 'Create Account'}
            </button>
          </div>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign In here</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
