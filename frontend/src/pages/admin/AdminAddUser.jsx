import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validators';

const AdminAddUser = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
    };
    const filtered = Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
    setErrors(filtered);
    return Object.keys(filtered).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/admin/users', form);
      setSuccess('User created successfully!');
      setTimeout(() => navigate('/admin/users'), 1500);
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        setErrors(Object.fromEntries(data.errors.map((e) => [e.path, e.msg])));
      } else {
        setServerError(data?.message || 'Failed to create user');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <Link to="/admin/users" style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>← Back to Users</Link>
        <h2 style={{ marginTop: 8 }}>Add New User</h2>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="required">*</span></label>
            <input className={`form-input${errors.name ? ' error' : ''}`} name="name" value={form.name} onChange={handleChange} placeholder="Min 20, max 60 characters" />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Email <span className="required">*</span></label>
            <input className={`form-input${errors.email ? ' error' : ''}`} name="email" type="email" value={form.email} onChange={handleChange} placeholder="user@example.com" />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Password <span className="required">*</span></label>
            <input className={`form-input${errors.password ? ' error' : ''}`} name="password" type="password" value={form.password} onChange={handleChange} placeholder="8-16 chars, 1 uppercase, 1 special" />
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className={`form-input${errors.address ? ' error' : ''}`} name="address" value={form.address} onChange={handleChange} placeholder="Optional address" />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Role <span className="required">*</span></label>
            <select className="form-select" name="role" value={form.role} onChange={handleChange}>
              <option value="user">Normal User</option>
              <option value="admin">Admin</option>
              <option value="store_owner">Store Owner</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/users')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAddUser;
