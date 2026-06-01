import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((r) => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <p>Platform overview and quick actions</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{stats?.totalUsers ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Stores</div>
          <div className="stat-value">{stats?.totalStores ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Ratings</div>
          <div className="stat-value">{stats?.totalRatings ?? 0}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div className="card">
          <div className="card-title">User Management</div>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: 16 }}>
            Add and manage normal users, admins, and store owners.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/admin/users" className="btn btn-secondary btn-sm">View Users</Link>
            <Link to="/admin/users/add" className="btn btn-primary btn-sm">Add User</Link>
          </div>
        </div>
        <div className="card">
          <div className="card-title">Store Management</div>
          <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem', marginBottom: 16 }}>
            Add new stores and view all registered stores with ratings.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/admin/stores" className="btn btn-secondary btn-sm">View Stores</Link>
            <Link to="/admin/stores/add" className="btn btn-primary btn-sm">Add Store</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
