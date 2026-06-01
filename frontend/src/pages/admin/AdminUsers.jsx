import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const ROLES = ['', 'user', 'admin', 'store_owner'];
const SORT_COLS = ['name', 'email', 'address', 'role'];

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ by: 'name', order: 'ASC' });
  const navigate = useNavigate();

  const fetchUsers = () => {
    setLoading(true);
    const params = { ...filters, sortBy: sort.by, sortOrder: sort.order };
    api.get('/admin/users', { params })
      .then((r) => setUsers(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [filters, sort]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const toggleSort = (col) => {
    setSort((s) => ({
      by: col,
      order: s.by === col && s.order === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const thClass = (col) =>
    `${sort.by === col ? (sort.order === 'ASC' ? 'sort-asc' : 'sort-desc') : ''}`;

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Users</h2>
          <p>Manage all users on the platform</p>
        </div>
        <Link to="/admin/users/add" className="btn btn-primary">+ Add User</Link>
      </div>

      <div className="filters">
        <input className="form-input" name="name" placeholder="Filter by name" value={filters.name} onChange={handleFilter} />
        <input className="form-input" name="email" placeholder="Filter by email" value={filters.email} onChange={handleFilter} />
        <input className="form-input" name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilter} />
        <select className="form-select" name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All Roles</option>
          <option value="user">Normal User</option>
          <option value="admin">Admin</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👤</div>
          <p>No users found</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {SORT_COLS.map((col) => (
                  <th key={col} className={thClass(col)} onClick={() => toggleSort(col)}>
                    {col.charAt(0).toUpperCase() + col.slice(1).replace('_', ' ')}
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.address || '—'}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/admin/users/${u.id}`)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
