import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';
import { useAuth } from '../../contexts/AuthContext';

const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    api.get('/owner/dashboard')
      .then((r) => setData(r.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return (
    <div className="page">
      <div className="alert alert-error">{error}</div>
      <p style={{ color: 'var(--gray-500)', fontSize: '0.9rem' }}>
        No store is currently assigned to your account. Please contact the administrator.
      </p>
    </div>
  );

  const { store, ratings } = data;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Store Dashboard</h2>
        <p>Welcome back, {user?.name?.split(' ')[0]}</p>
      </div>

      <div className="card" style={{ marginBottom: 24, maxWidth: 600 }}>
        <div className="card-title">Your Store</div>
        <h3 style={{ marginBottom: 6 }}>{store.name}</h3>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: 16 }}>{store.address}</p>

        <div style={{ display: 'flex', gap: 32 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Average Rating</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <StarRating value={Math.round(store.avg_rating || 0)} readonly size="large" />
              <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f59e0b' }}>
                {store.avg_rating ? parseFloat(store.avg_rating).toFixed(1) : '—'}
              </span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Total Ratings</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{store.rating_count}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Users Who Rated Your Store</div>
        {ratings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">⭐</div>
            <p>No ratings yet. Check back soon!</p>
          </div>
        ) : (
          <div className="owner-ratings-list">
            {ratings.map((r) => (
              <div key={r.id} className="owner-rating-item">
                <div>
                  <div className="owner-rating-user">{r.name}</div>
                  <div className="owner-rating-email">{r.email}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StarRating value={r.rating} readonly />
                  <span style={{ fontWeight: 600, color: '#f59e0b' }}>{r.rating}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
