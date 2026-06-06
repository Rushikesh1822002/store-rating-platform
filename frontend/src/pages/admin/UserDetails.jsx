import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import StarRating from '../../components/StarRating';
import { ArrowLeft, User, Mail, MapPin, Shield, Store, Star } from 'lucide-react';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
      } catch (error) {
        console.error(error);
        showToast('Failed to load user details profile', 'danger');
        navigate('/admin/users');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, navigate, showToast]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading profile details...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="empty-state">
        <User className="empty-icon" size={40} />
        <h3>User Profile Not Found</h3>
        <p>The profile you are trying to view does not exist in the database.</p>
        <button onClick={() => navigate('/admin/users')} className="btn btn-primary" style={{ width: 'auto', marginTop: '1rem' }}>
          Back to Directory
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title">
          <button 
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              marginBottom: '0.75rem',
              padding: 0
            }} 
            onClick={() => navigate('/admin/users')}
          >
            <ArrowLeft size={16} />
            <span>Back to Users</span>
          </button>
          <h2>Inspect User Profile</h2>
          <p>Detailed view of client authentication registration</p>
        </div>
      </div>

      <div className="details-card">
        <div className="details-row">
          <div className="details-label">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={16} />
              <span>Full Name</span>
            </div>
          </div>
          <div className="details-value" style={{ fontSize: '1.1rem', fontWeight: 600 }}>
            {user.name}
          </div>
        </div>

        <div className="details-row">
          <div className="details-label">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} />
              <span>Email Address</span>
            </div>
          </div>
          <div className="details-value">
            {user.email}
          </div>
        </div>

        <div className="details-row">
          <div className="details-label">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} />
              <span>Physical Address</span>
            </div>
          </div>
          <div className="details-value" style={{ whiteSpace: 'pre-wrap' }}>
            {user.address}
          </div>
        </div>

        <div className="details-row">
          <div className="details-label">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={16} />
              <span>Access Role</span>
            </div>
          </div>
          <div className="details-value">
            <span className={`role-badge ${user.role.toLowerCase()}`} style={{ fontSize: '0.85rem' }}>
              {user.role === 'STORE_OWNER' ? 'Store Owner' : user.role.toLowerCase()}
            </span>
          </div>
        </div>

        {/* Conditional rendering for STORE_OWNER */}
        {user.role === 'STORE_OWNER' && (
          <div className="owner-store-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', marginBottom: '0.75rem' }}>
              <Store size={18} />
              <h4 style={{ margin: 0 }}>Assigned Store Outlet</h4>
            </div>

            {user.store ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user.store.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Overall Score:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <StarRating rating={user.store.average_rating} size={15} />
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {user.store.average_rating} / 5.00
                    </strong>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>
                This store owner does not currently have any store cataloged or assigned to them.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetails;
