import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import StarRating from '../../components/StarRating';
import { 
  Search, Star, Calendar, ArrowUpDown, ArrowUp, ArrowDown, 
  ChevronLeft, ChevronRight, MessageSquare 
} from 'lucide-react';

const OwnerDashboard = () => {
  const { showToast } = useToast();

  // Page states
  const [ratings, setRatings] = useState([]);
  const [store, setStore] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [loading, setLoading] = useState(true);

  // Fetch reviews for owner's store
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/owner/ratings', {
        params: {
          page,
          limit,
          search: search.trim(),
          sort,
          order
        }
      });
      setRatings(response.data.ratings);
      setTotal(response.data.total);
      setStore(response.data.store);
    } catch (error) {
      console.error(error);
      showToast('Failed to load store feedback dashboard', 'danger');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sort, order, showToast]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchDashboardData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchDashboardData]);

  // Sort toggle handler
  const handleSort = (column) => {
    if (sort === column) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(column);
      setOrder('desc'); // Default to descending for ratings/dates
    }
    setPage(1);
  };

  // Helper sorting indicators
  const getSortIcon = (column) => {
    if (sort !== column) return <ArrowUpDown size={14} style={{ opacity: 0.5 }} />;
    return order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  // Helper date formatter
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Store Owner Dashboard</h2>
          {store ? (
            <p>Feedback and analytics panel for <strong style={{ color: 'var(--text-primary)' }}>{store.name}</strong></p>
          ) : (
            <p>Feedback and analytics panel</p>
          )}
        </div>
      </div>

      {loading && !store ? (
        // Loading state
        <div className="stats-grid">
          <div className="skeleton-card skeleton" style={{ height: '120px' }}></div>
        </div>
      ) : store === null ? (
        // Store owner owns no store yet
        <div className="empty-state" style={{ padding: '4rem 2rem' }}>
          <Star className="empty-icon" size={48} />
          <h3>No Store Allocated</h3>
          <p>You have not been assigned a store outlet yet. Please contact the System Administrator to assign your store outlet.</p>
        </div>
      ) : (
        <>
          {/* Average Rating Card */}
          <div className="stats-grid">
            <div className="stat-card" style={{ flex: 'none', maxWidth: '400px' }}>
              <div className="stat-icon warning">
                <Star size={24} fill="var(--warning)" />
              </div>
              <div className="stat-details">
                <h3>Store Average Rating</h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                  <span className="stat-value">{store.average_rating || '0.00'}</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>/ 5.00</span>
                </div>
                <div style={{ marginTop: '0.25rem' }}>
                  <StarRating rating={store.average_rating || 0} size={16} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              Customer Ratings & Reviews
            </h3>
          </div>

          {/* Search box controls */}
          <div className="controls-panel">
            <div className="search-box-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="input-control search-input"
                placeholder="Search by customer name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          {/* Ratings list table */}
          <div className="table-container">
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleSort('name')}>
                      <div className="th-content">
                        Customer Name {getSortIcon('name')}
                      </div>
                    </th>
                    <th className="sortable" onClick={() => handleSort('email')}>
                      <div className="th-content">
                        Customer Email {getSortIcon('email')}
                      </div>
                    </th>
                    <th className="sortable" onClick={() => handleSort('rating')}>
                      <div className="th-content">
                        Rating Score {getSortIcon('rating')}
                      </div>
                    </th>
                    <th className="sortable" onClick={() => handleSort('created_at')}>
                      <div className="th-content">
                        Date Submitted {getSortIcon('created_at')}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: limit }).map((_, idx) => (
                      <tr key={idx}>
                        <td><div className="skeleton skeleton-text" style={{ width: '130px', margin: 0 }}></div></td>
                        <td><div className="skeleton skeleton-text" style={{ width: '160px', margin: 0 }}></div></td>
                        <td><div className="skeleton skeleton-text" style={{ width: '80px', margin: 0 }}></div></td>
                        <td><div className="skeleton skeleton-text" style={{ width: '120px', margin: 0 }}></div></td>
                      </tr>
                    ))
                  ) : ratings.length === 0 ? (
                    <tr>
                      <td colSpan="4">
                        <div className="empty-state" style={{ border: 'none', background: 'none' }}>
                          <MessageSquare className="empty-icon" size={40} />
                          <h3>No Ratings Yet</h3>
                          <p>
                            {search.trim() 
                              ? 'No ratings match your customer search filter.' 
                              : 'Your store has not received any customer ratings yet.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    ratings.map((rate) => (
                      <tr key={rate.id}>
                        <td><strong style={{ color: 'var(--text-primary)' }}>{rate.user_name}</strong></td>
                        <td>{rate.user_email}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <StarRating rating={rate.rating} size={14} />
                            <strong style={{ fontSize: '0.85rem' }}>({rate.rating})</strong>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)' }}>
                            <Calendar size={14} />
                            <span>{formatDate(rate.created_at)}</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {!loading && totalPages > 1 && (
              <div className="pagination">
                <span className="pagination-info">
                  Showing page {page} of {totalPages} ({total} total reviews)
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
        </>
      )}
    </div>
  );
};

export default OwnerDashboard;
