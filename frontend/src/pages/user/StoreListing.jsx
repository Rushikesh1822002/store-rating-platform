import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import StarRating from '../../components/StarRating';
import { Search, Store, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

const StoreListing = () => {
  const { showToast } = useToast();

  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(6); // 6 cards per page fits nicely in grids
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [ratingSubmittingMap, setRatingSubmittingMap] = useState({}); // Tracking loading status of inline rating clicks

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
      showToast('Failed to fetch stores directory', 'danger');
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

  // Rate action handler (works for POST and PUT)
  const handleRate = async (storeId, value, myRatingId) => {
    // Prevent double submission
    if (ratingSubmittingMap[storeId]) return;

    setRatingSubmittingMap((prev) => ({ ...prev, [storeId]: true }));
    try {
      if (myRatingId) {
        // User already rated. Perform PUT update
        await api.put(`/ratings/${myRatingId}`, { rating: value });
        showToast('Your rating has been updated successfully!', 'success');
      } else {
        // User has not rated yet. Perform POST create
        await api.post('/ratings', { store_id: storeId, rating: value });
        showToast('Thank you for rating the store!', 'success');
      }
      fetchStores(); // Reload listing to fetch updated average and my_rating_id
    } catch (error) {
      console.error(error);
      const serverMessage = error.response?.data?.message || 'Failed to submit rating. Please try again.';
      showToast(serverMessage, 'danger');
    } finally {
      setRatingSubmittingMap((prev) => ({ ...prev, [storeId]: false }));
    }
  };

  // Toggle sorting params
  const handleSortToggle = (field) => {
    if (sort === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field);
      setOrder('asc');
    }
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Store Catalog</h2>
          <p>Browse local outlets, view overall ratings, and submit your personal ratings</p>
        </div>
      </div>

      {/* Control panel */}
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

        <div className="filters-group">
          <button 
            className="pagination-btn" 
            onClick={() => handleSortToggle('name')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <span>Sort by Name</span>
            {sort === 'name' ? (
              order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
            ) : <ArrowUpDown size={14} style={{ opacity: 0.5 }} />}
          </button>

          <button 
            className="pagination-btn" 
            onClick={() => handleSortToggle('average_rating')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <span>Sort by Rating</span>
            {sort === 'average_rating' ? (
              order === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
            ) : <ArrowUpDown size={14} style={{ opacity: 0.5 }} />}
          </button>
        </div>
      </div>

      {/* Grid container */}
      {loading ? (
        <div className="stores-grid">
          {Array.from({ length: limit }).map((_, idx) => (
            <div key={idx} className="skeleton-card skeleton"></div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <Store className="empty-icon" size={48} />
          <h3>No Stores Found</h3>
          <p>We couldn't find any stores matching your search query. Try typing another name or city location.</p>
        </div>
      ) : (
        <>
          <div className="stores-grid">
            {stores.map((store) => (
              <div key={store.id} className="store-card">
                <div>
                  <div className="store-card-header">
                    <h3 className="store-card-title">{store.name}</h3>
                  </div>
                  <p className="store-card-address">{store.address}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Contact: {store.email}
                  </p>
                </div>

                <div className="store-ratings-row">
                  <div className="store-rating-box">
                    <span className="store-rating-label">Overall Rating</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <StarRating rating={store.average_rating} size={15} />
                      <strong style={{ fontSize: '0.9rem' }}>{store.average_rating || '0.0'}</strong>
                    </div>
                  </div>

                  <div className="store-my-rating-box">
                    <span className="store-rating-label">My Rating</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <StarRating 
                        rating={store.my_rating || 0} 
                        interactive={!ratingSubmittingMap[store.id]} 
                        size={18}
                        onChange={(val) => handleRate(store.id, val, store.my_rating_id)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="pagination" style={{ borderRadius: 'var(--radius-md)', background: 'var(--bg-card)' }}>
              <span className="pagination-info">
                Showing page {page} of {totalPages} ({total} stores)
              </span>
              <div className="pagination-controls">
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(page - 1)} 
                  disabled={page === 1}
                >
                  Prev
                </button>
                <button 
                  className="pagination-btn" 
                  onClick={() => setPage(page + 1)} 
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StoreListing;
