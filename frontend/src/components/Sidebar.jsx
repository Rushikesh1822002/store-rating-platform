import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, Store, KeyRound, Star } from 'lucide-react';

const Sidebar = () => {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  const renderLinks = () => {
    switch (currentUser.role) {
      case 'ADMIN':
        return (
          <>
            <li>
              <NavLink to="/admin/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Users size={18} />
                <span>Manage Users</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/stores" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Store size={18} />
                <span>Manage Stores</span>
              </NavLink>
            </li>
          </>
        );
      case 'STORE_OWNER':
        return (
          <>
            <li>
              <NavLink to="/owner/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard size={18} />
                <span>Store Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/change-password" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <KeyRound size={18} />
                <span>Change Password</span>
              </NavLink>
            </li>
          </>
        );
      case 'USER':
      default:
        return (
          <>
            <li>
              <NavLink to="/stores" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Store size={18} />
                <span>Stores</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/change-password" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <KeyRound size={18} />
                <span>Change Password</span>
              </NavLink>
            </li>
          </>
        );
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo">StoreRating</span>
      </div>
      <ul className="sidebar-menu">
        {renderLinks()}
      </ul>
      <div className="sidebar-footer">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          v1.0.0
        </span>
      </div>
    </aside>
  );
};

export default Sidebar;
