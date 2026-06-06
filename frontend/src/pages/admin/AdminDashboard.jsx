import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { Users, Store, Star } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (error) {
        console.error(error);
        showToast('Failed to fetch dashboard metrics. Please reload.', 'danger');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [showToast]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Admin Dashboard</h2>
          <p>System metrics overview and statistics</p>
        </div>
      </div>

      {loading ? (
        <div className="stats-grid">
          <div className="skeleton-card skeleton" style={{ height: '120px' }}></div>
          <div className="skeleton-card skeleton" style={{ height: '120px' }}></div>
          <div className="skeleton-card skeleton" style={{ height: '120px' }}></div>
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-details">
              <h3>Total Users</h3>
              <div className="stat-value">{stats?.totalUsers || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon success">
              <Store size={24} />
            </div>
            <div className="stat-details">
              <h3>Total Stores</h3>
              <div className="stat-value">{stats?.totalStores || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon warning">
              <Star size={24} />
            </div>
            <div className="stat-details">
              <h3>Total Ratings</h3>
              <div className="stat-value">{stats?.totalRatings || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* Background illustration / welcome section */}
      <div className="details-card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>
          Welcome back to the Administration Control Panel
        </h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '0.95rem' }}>
          Use the left-hand navigation panel to manage user profiles, change default authorization roles, assign store owners, and control the global store catalogs.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;
