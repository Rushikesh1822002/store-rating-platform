import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { LogOut, Bell } from 'lucide-react';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Logged out successfully', 'success');
    } catch (error) {
      console.error(error);
      showToast('An error occurred during logout', 'danger');
    }
  };

  // Helper to extract user initials
  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Mobile menu trigger is handled by index.css media query trigger */}
      </div>
      {currentUser && (
        <div className="navbar-right">
          {/* Notification Icon */}
          <button className="navbar-notification-btn" title="View alerts">
            <Bell size={18} />
            <span className="navbar-notification-badge"></span>
          </button>

          {/* User profile group */}
          <div className="navbar-user-info-group">
            <div className="navbar-avatar" title={currentUser.name}>
              {getInitials(currentUser.name)}
            </div>

            <div className="navbar-user-info">
              <span className="navbar-user-name">{currentUser.name}</span>
              <span style={{ marginTop: '2px' }}>
                <span className={`role-badge ${currentUser.role.toLowerCase()}`} style={{ padding: '0.15rem 0.5rem', fontSize: '0.65rem' }}>
                  {currentUser.role === 'STORE_OWNER' ? 'Owner' : currentUser.role.toLowerCase()}
                </span>
              </span>
            </div>
          </div>

          <button className="navbar-logout-btn" onClick={handleLogout} title="Log out of application">
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
