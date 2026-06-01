import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

const AdminUserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then((r) => setUser(r.data))
      .catch(() => setError('User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading user...</div>;
  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <Link to="/admin/users" style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>← Back to Users</Link>
        <h2 style={{ marginTop: 8 }}>User Details</h2>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Name</div>
            <div style={{ fontWeight: 500 }}>{user.name}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Email</div>
            <div>{user.email}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Address</div>
            <div>{user.address || '—'}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>Role</div>
            <span className={`badge badge-${user.role}`}>{user.role.replace('_', ' ')}</span>
          </div>
          {user.role === 'store_owner' && (
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Store Rating</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StarRating value={Math.round(user.avg_rating || 0)} readonly />
                <span style={{ fontWeight: 600, color: '#f59e0b' }}>
                  {user.avg_rating ? parseFloat(user.avg_rating).toFixed(1) : 'No ratings yet'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetail;
