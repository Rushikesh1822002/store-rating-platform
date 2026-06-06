import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import StarRating from '../../components/StarRating';
import { validateEmail, validateAddress } from '../../utils/validation';
import { 
  Search, Plus, Trash2, X, ChevronLeft, ChevronRight, 
  ArrowUpDown, ArrowUp, ArrowDown, Store 
} from 'lucide-react';

const StoreManagement = () => {
  const { showToast } = useToast();

  // Listing State
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [owners, setOwners] = useState([]); // List of STORE_OWNER users
  const [modalErrors, setModalErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch stores list
  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/stores', {
        params: {
          page,
          limit,
          search: search.trim(),
          sort,
          order
        }
      });
      setStores(response.data.stores);
      setTotal(response.data.total);
    } catch (error) {
      console.error(error);
      showToast('Failed to fetch stores catalog', 'danger');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sort, order, showToast]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStores();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchStores]);

  // Fetch store owners when opening modal
  const fetchStoreOwners = async () => {
    try {
      // Get all users with role STORE_OWNER
      const response = await api.get('/users', {
        params: {
          role: 'STORE_OWNER',
          limit: 100 // Fetch a substantial list to populate dropdown
        }
      });
      setOwners(response.data.users);
      if (response.data.users.length > 0) {
        setOwnerId(response.data.users[0].id.toString());
      }
    } catch (error) {
      console.error(error);
      showToast('Failed to load store owners directory', 'danger');
    }
  };

  useEffect(() => {
    if (showModal) {
      fetchStoreOwners();
    }
  }, [showModal]);

  // Sort handler
  const handleSort = (column) => {
    if (sort === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(column);
      setOrder('asc');
    }
    setPage(1);
  };

  // Add store submit handler
  const handleAddStore = async (e) => {
    e.preventDefault();
    setModalErrors({});

    // Client-side validations
    const nameErr = !name.trim() ? 'Store name is required' : (name.length < 5 ? 'Name must be at least 5 characters' : null);
    const emailErr = validateEmail(email);
    const addressErr = validateAddress(address);
    const ownerErr = !ownerId ? 'Owner assignment is required' : null;

    if (nameErr || emailErr || addressErr || ownerErr) {
      setModalErrors({
        name: nameErr,
        email: emailErr,
        address: addressErr,
        owner_id: ownerErr
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/stores', {
        name,
        email,
        address,
        owner_id: parseInt(ownerId)
      });
      showToast('Store created successfully and owner assigned!', 'success');
      setShowModal(false);
      
      // Reset fields
      setName('');
      setEmail('');
      setAddress('');
      setOwnerId('');
      
      fetchStores();
    } catch (error) {
      console.error(error);
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setModalErrors(serverErrors);
      } else {
        const message = error.response?.data?.message || 'Failed to create store record.';
        showToast(message, 'danger');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete store handler
  const handleDeleteStore = async (id, storeName) => {
    if (window.confirm(`Are you sure you want to delete the store: "${storeName}"? All ratings will also be deleted.`)) {
      try {
        await api.delete(`/stores/${id}`);
        showToast('Store catalog record deleted successfully.', 'success');
        
        if (stores.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchStores();
        }
      } catch (error) {
        console.error(error);
        showToast('Failed to delete store record', 'danger');
      }
    }
  };

  // Sorting indicator rendering
  const getSortIcon = (column) => {
    if (sort !== column) return <ArrowUpDown size={14} style={{ opacity: 0.5 }} />;
    return order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Store Management</h2>
          <p>Register, catalog, and allocate store outlets to store owners</p>
        </div>
        <div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Add Store</span>
          </button>
        </div>
      </div>

      {/* Control panel for filters */}
      <div className="controls-panel">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="input-control search-input"
            placeholder="Search by store name or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Stores table */}
      <div className="table-container">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('name')}>
                  <div className="th-content">
                    Store Name {getSortIcon('name')}
                  </div>
                </th>
                <th>Email</th>
                <th>Address</th>
                <th>Owner Name</th>
                <th className="sortable" onClick={() => handleSort('average_rating')}>
                  <div className="th-content">
                    Average Rating {getSortIcon('average_rating')}
                  </div>
                </th>
                <th style={{ width: '100px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: limit }).map((_, idx) => (
                  <tr key={idx}>
                    <td><div className="skeleton skeleton-text" style={{ width: '150px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '160px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '220px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '110px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '90px', margin: 0 }}></div></td>
                    <td><div className="skeleton skeleton-text" style={{ width: '40px', margin: 0 }}></div></td>
                  </tr>
                ))
              ) : stores.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state" style={{ border: 'none', background: 'none' }}>
                      <Store className="empty-icon" size={40} />
                      <h3>No Stores cataloged</h3>
                      <p>Try resetting the search terms or create a store.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                stores.map((store) => (
                  <tr key={store.id}>
                    <td><strong style={{ color: 'var(--text-primary)' }}>{store.name}</strong></td>
                    <td>{store.email}</td>
                    <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {store.address}
                    </td>
                    <td>
                      {store.owner_name ? (
                        <span style={{ fontWeight: 500 }}>{store.owner_name}</span>
                      ) : (
                        <em style={{ color: 'var(--text-muted)' }}>Unassigned</em>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <StarRating rating={store.average_rating} size={15} />
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{store.average_rating}</span>
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button 
                          className="action-btn delete" 
                          onClick={() => handleDeleteStore(store.id, store.name)}
                          title="Delete Store"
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
              Showing page {page} of {totalPages} ({total} total stores)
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

      {/* Add Store Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Register New Store Outlet</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setModalErrors({}); }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddStore} noValidate>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="store-name">Store Name</label>
                  <input
                    id="store-name"
                    type="text"
                    className={`input-control ${modalErrors.name ? 'input-error' : ''}`}
                    placeholder="Enter store name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.name && <span className="error-text">{modalErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="store-email">Contact Email</label>
                  <input
                    id="store-email"
                    type="email"
                    className={`input-control ${modalErrors.email ? 'input-error' : ''}`}
                    placeholder="storecontact@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                  {modalErrors.email && <span className="error-text">{modalErrors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="store-address">Location Address</label>
                  <textarea
                    id="store-address"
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
                  <label htmlFor="store-owner">Assign Store Owner</label>
                  {owners.length === 0 ? (
                    <div style={{ fontSize: '0.85rem', color: 'var(--danger)', padding: '0.5rem 0' }}>
                      No Store Owners found in system. Register a User with role STORE_OWNER first.
                    </div>
                  ) : (
                    <select
                      id="store-owner"
                      className="filter-select"
                      style={{ width: '100%' }}
                      value={ownerId}
                      onChange={(e) => setOwnerId(e.target.value)}
                      disabled={isSubmitting}
                    >
                      {owners.map((owner) => (
                        <option key={owner.id} value={owner.id}>
                          {owner.name} ({owner.email})
                        </option>
                      ))}
                    </select>
                  )}
                  {modalErrors.owner_id && <span className="error-text">{modalErrors.owner_id}</span>}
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
                  disabled={isSubmitting || owners.length === 0}
                >
                  {isSubmitting ? <div className="spinner"></div> : 'Register Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreManagement;
