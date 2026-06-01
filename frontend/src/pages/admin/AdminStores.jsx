import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import StarRating from '../../components/StarRating';

const SORT_COLS = ['name', 'email', 'address', 'avg_rating'];

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });

  const fetchStores = () => {
    setLoading(true);
    const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
    api.get('/admin/stores', { params })
      .then((r) => setStores(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStores(); }, [filters, sort]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const toggleSort = (col) =>
    setSort((s) => ({ by: col, order: s.by === col && s.order === 'ASC' ? 'DESC' : 'ASC' }));

  const thClass = (col) =>
    sort.by === col ? (sort.order === 'ASC' ? 'sort-asc' : 'sort-desc') : '';

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Stores</h2>
          <p>All registered stores and their ratings</p>
        </div>
        <Link to="/admin/stores/add" className="btn btn-primary">+ Add Store</Link>
      </div>

      <div className="filters">
        <input className="form-input" name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input className="form-input" name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input className="form-input" name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
      </div>

      {loading ? (
        <div className="loading">Loading stores...</div>
      ) : stores.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏪</div>
          <p>No stores found</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {SORT_COLS.map((col) => (
                  <th key={col} className={thClass(col)} onClick={() => toggleSort(col)}>
                    {col === 'avg_rating' ? 'Rating' : col.charAt(0).toUpperCase() + col.slice(1)}
                  </th>
                ))}
                <th>Owner</th>
                <th>Ratings</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <StarRating value={Math.round(s.avg_rating || 0)} readonly />
                      <span style={{ fontWeight: 600, color: '#f59e0b', fontSize: '0.875rem' }}>
                        {s.avg_rating ? parseFloat(s.avg_rating).toFixed(1) : '—'}
                      </span>
                    </div>
                  </td>
                  <td>{s.owner_name || '—'}</td>
                  <td>{s.rating_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStores;
