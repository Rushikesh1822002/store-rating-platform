import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { validateName, validateEmail, validateAddress, validatePassword } from '../../utils/validation';
import { 
  Search, Plus, Eye, Trash2, X, ChevronLeft, ChevronRight, 
  ArrowUpDown, ArrowUp, ArrowDown 
} from 'lucide-react';

const UserManagement = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // State for Listing
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [userRole, setUserRole] = useState('USER');
  const [modalErrors, setModalErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch users from API
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/users', {
        params: {
          page,
          limit,
          search: search.trim(),
          role,
          sort,
          order
        }
      });
      setUsers(response.data.users);
      setTotal(response.data.total);
    } catch (error) {
      console.error(error);
      showToast('Failed to retrieve users directory', 'danger');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, role, sort, order, showToast]);

  useEffect(() => {
    // Fetch users when parameters update
    const delayDebounceFn = setTimeout(() => {
      fetchUsers();
    }, 300); // 300ms debounce for typing search

    return () => clearTimeout(delayDebounceFn);
  }, [fetchUsers]);

  // Sort toggle handler
  const handleSort = (column) => {
    if (sort === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(column);
      setOrder('asc');
    }
    setPage(1); // reset to first page
  };

  // Add User submit handler
  const handleAddUser = async (e) => {
    e.preventDefault();
    setModalErrors({});

    // Client-side validations
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const addressErr = validateAddress(address);
    const passwordErr = validatePassword(password);

    if (nameErr || emailErr || addressErr || passwordErr) {
      setModalErrors({
        name: nameErr,
        email: emailErr,
        address: addressErr,
        password: passwordErr
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/users', {
        name,
        email,
        address,
        password,
        role: userRole
      });
      showToast('New user account registered successfully!', 'success');
      setShowModal(false);
      
      // Reset fields
      setName('');
      setEmail('');
      setAddress('');
      setPassword('');
      setUserRole('USER');
      
      fetchUsers(); // Refresh listings
    } catch (error) {
      console.error(error);
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setModalErrors(serverErrors);
      } else {
        const message = error.response?.data?.message || 'Failed to create user. Please try again.';
        showToast(message, 'danger');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete user handler
  const handleDeleteUser = async (id, userName) => {
    if (window.confirm(`Are you sure you want to delete user: "${userName}"?`)) {
      try {
        await api.delete(`/users/${id}`);
        showToast('User account successfully deleted.', 'success');
        
        // Adjust page if deleting last item of current page
        if (users.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchUsers();
        }
      } catch (error) {
        console.error(error);
        showToast(error.response?.data?.message || 'Failed to delete user profile', 'danger');
      }
    }
  };

  // Render sorting arrows
  const getSortIcon = (column) => {
    if (sort !== column) return <ArrowUpDown size={14} style={{ opacity: 0.5 }} />;
    return order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>User Management</h2>
          <p>Create, inspect, and delete system user profiles</p>
        </div>
        <div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Control panel for searching and filtering */}
      <div className="controls-panel">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input-control search-input"
            placeholder="Search by name, email or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="filters-group">
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Filter Role:</label>
          <select
            className="filter-select"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
        </div>
      </div>

      {/* Users table */}
      <div className="table-container">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('name')}>
                  <div className="th-content">
                    Name {getSortIcon('name')}
                  </div>
                </th>
                <th className="sortable" onClick={() => handleSort('email')}>
                  <div className="th-content">
                    Email {getSortIcon('email')}
                  </div>
                </th>
                <th className="sortable" onClick={() => handleSort('address')}>
                  <div className="th-content">
                    Address {getSortIcon('address')}
                  </div>
                </th>
                <th className="sortable" onClick={() => handleSort('role')}>
                  <div className="th-content">
                    Role {getSortIcon('role')}
                  </div>
                </th>
                <th style={{ width: '120px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                // Table rows loading state skeleton
                Array.from({ length: limit }).map((_, idx) => (
                  <tr key={idx}>
                    <td><div className="skeleton skeleton-text" style={{ width: '130px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '180px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '220px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '70px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '60px', margin: 0 }}></div></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <div className="empty-state" style={{ border: 'none', background: 'none' }}>
                      <Users className="empty-icon" size={40} />
                      <h3>No Users Found</h3>
                      <p>Try resetting the search keywords or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td><strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.address}
                    </td>
                    <td>
                      <span className={`role-badge ${user.role.toLowerCase()}`}>
                        {user.role === 'STORE_OWNER' ? 'Owner' : user.role.toLowerCase()}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button 
                          className="action-btn edit" 
                          onClick={() => navigate(`/admin/users/${user.id}`)}
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button 
                          className="action-btn delete" 
                          onClick={() => handleDeleteUser(user.id, user.name)}
                          title="Delete User"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {!loading && totalPages > 1 && (
          <div className="pagination">
            <span className="pagination-info">
              Showing page {page} of {totalPages} ({total} total users)
            </span>
            <div className="pagination-controls">
              <button 
                className="pagination-btn" 
                onClick={() => setPage(page - 1)} 
                disabled={page === 1}
              >
                <ChevronLeft size={16} />
                <span>Prev</span>
              </button>
              <button 
                className="pagination-btn" 
                onClick={() => setPage(page + 1)} 
                disabled={page === totalPages}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create New User Profile</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setModalErrors({}); }}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="modal-name">Full Name</label>
                  <input
                    id="modal-name"
                    type="text"
                    className={`input-control ${modalErrors.name ? 'input-error' : ''}`}
                    placeholder="20 to 60 characters"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.name && <span className="error-text">{modalErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-email">Email Address</label>
                  <input
                    id="modal-email"
                    type="email"
                    className={`input-control ${modalErrors.email ? 'input-error' : ''}`}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.email && <span className="error-text">{modalErrors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-address">Home Address</label>
                  <textarea
                    id="modal-address"
                    className={`input-control ${modalErrors.address ? 'input-error' : ''}`}
                    style={{ minHeight: '60px', resize: 'vertical' }}
                    placeholder="Maximum 400 characters"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.address && <span className="error-text">{modalErrors.address}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-password">Initial Password</label>
                  <input
                    id="modal-password"
                    type="password"
                    className={`input-control ${modalErrors.password ? 'input-error' : ''}`}
                    placeholder="8-16 chars, 1 uppercase, 1 special char"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.password && <span className="error-text">{modalErrors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="modal-role">Access Authorization Role</label>
                  <select
                    id="modal-role"
                    className="filter-select"
                    style={{ width: '100%' }}
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value)}
                    disabled={isSubmitting}
                  >
                    <option value="USER">Normal User (USER)</option>
                    <option value="STORE_OWNER">Store Owner (STORE_OWNER)</option>
                    <option value="ADMIN">System Administrator (ADMIN)</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ width: 'auto' }} 
                  onClick={() => { setShowModal(false); setModalErrors({}); }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: 'auto', minWidth: '120px' }} 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <div className="spinner"></div> : 'Register User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
