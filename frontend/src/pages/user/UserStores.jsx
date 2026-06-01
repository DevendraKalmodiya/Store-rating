import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

const UserStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });
  const [ratingModal, setRatingModal] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [ratingError, setRatingError] = useState('');

  const fetchStores = () => {
    setLoading(true);
    const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
    api.get('/stores', { params })
      .then((r) => setStores(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStores(); }, [filters, sort]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const toggleSort = (col) =>
    setSort((s) => ({ by: col, order: s.by === col && s.order === 'ASC' ? 'DESC' : 'ASC' }));

  const openRatingModal = (store) => {
    setRatingModal(store);
    setRatingValue(store.user_rating || 0);
    setRatingError('');
  };

  const closeModal = () => {
    setRatingModal(null);
    setRatingValue(0);
    setRatingError('');
  };

  const submitRating = async () => {
    if (!ratingValue || ratingValue < 1 || ratingValue > 5) {
      setRatingError('Please select a rating between 1 and 5');
      return;
    }
    setRatingLoading(true);
    setRatingError('');
    try {
      await api.post(`/stores/${ratingModal.id}/ratings`, { rating: ratingValue });
      closeModal();
      fetchStores();
    } catch (err) {
      setRatingError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setRatingLoading(false);
    }
  };

  const thClass = (col) =>
    sort.by === col ? (sort.order === 'ASC' ? 'sort-asc' : 'sort-desc') : '';

  return (
    <div className="page">
      <div className="page-header">
        <h2>Browse Stores</h2>
        <p>Discover stores and share your ratings</p>
      </div>

      <div className="filters">
        <input className="form-input" name="name" placeholder="Search by name" value={filters.name} onChange={handleFilter} />
        <input className="form-input" name="address" placeholder="Search by address" value={filters.address} onChange={handleFilter} />
        <select
          className="form-select"
          value={sort.by + '_' + sort.order}
          onChange={(e) => {
            const [by, order] = e.target.value.split('_');
            setSort({ by, order });
          }}
        >
          <option value="name_ASC">Name A-Z</option>
          <option value="name_DESC">Name Z-A</option>
          <option value="avg_rating_DESC">Highest Rated</option>
          <option value="avg_rating_ASC">Lowest Rated</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading stores...</div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏪</div>
          <p>No stores found</p>
        </div>
      ) : (
        <div className="store-grid">
          {stores.map((store) => (
            <div key={store.id} className="store-card">
              <h3>{store.name}</h3>
              <p className="store-address">{store.address || 'Address not provided'}</p>

              <div className="store-meta">
                <div className="avg-rating">
                  <StarRating value={Math.round(store.avg_rating || 0)} readonly />
                  <span style={{ marginLeft: 4 }}>
                    <strong>{store.avg_rating ? parseFloat(store.avg_rating).toFixed(1) : '—'}</strong>
                    <span style={{ color: 'var(--gray-400)', fontSize: '0.75rem' }}> ({store.rating_count} ratings)</span>
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 12, padding: '10px 0', borderTop: '1px solid var(--gray-100)' }}>
                <div className="your-rating" style={{ marginBottom: 8 }}>
                  Your rating:{' '}
                  {store.user_rating ? (
                    <StarRating value={store.user_rating} readonly />
                  ) : (
                    <span style={{ color: 'var(--gray-400)' }}>Not rated yet</span>
                  )}
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => openRatingModal(store)}
                >
                  {store.user_rating ? 'Modify Rating' : 'Rate Store'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{ratingModal.user_rating ? 'Modify Rating' : 'Rate Store'}</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>

            <p style={{ color: 'var(--gray-600)', marginBottom: 20 }}>
              Rate <strong>{ratingModal.name}</strong>
            </p>

            {ratingError && <div className="alert alert-error">{ratingError}</div>}

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <StarRating value={ratingValue} onChange={setRatingValue} size="large" />
            </div>

            <p style={{ textAlign: 'center', color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: 24 }}>
              {ratingValue > 0 ? `You selected ${ratingValue} star${ratingValue > 1 ? 's' : ''}` : 'Click a star to rate'}
            </p>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={submitRating} disabled={ratingLoading}>
                {ratingLoading ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserStores;
