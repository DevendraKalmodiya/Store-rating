import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { validateName, validateEmail, validateAddress } from '../../utils/validators';

const AdminAddStore = () => {
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/users', { params: { role: 'store_owner' } })
      .then((r) => setOwners(r.data))
      .catch(console.error);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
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
      const payload = { ...form, owner_id: form.owner_id ? parseInt(form.owner_id) : undefined };
      await api.post('/admin/stores', payload);
      setSuccess('Store created successfully!');
      setTimeout(() => navigate('/admin/stores'), 1500);
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        setErrors(Object.fromEntries(data.errors.map((e) => [e.path, e.msg])));
      } else {
        setServerError(data?.message || 'Failed to create store');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <Link to="/admin/stores" style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>← Back to Stores</Link>
        <h2 style={{ marginTop: 8 }}>Add New Store</h2>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Store Name <span className="required">*</span></label>
            <input className={`form-input${errors.name ? ' error' : ''}`} name="name" value={form.name} onChange={handleChange} placeholder="Min 20, max 60 characters" />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Store Email <span className="required">*</span></label>
            <input className={`form-input${errors.email ? ' error' : ''}`} name="email" type="email" value={form.email} onChange={handleChange} placeholder="store@example.com" />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className={`form-input${errors.address ? ' error' : ''}`} name="address" value={form.address} onChange={handleChange} placeholder="Store address" />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Assign Owner (optional)</label>
            <select className="form-select" name="owner_id" value={form.owner_id} onChange={handleChange}>
              <option value="">No owner assigned</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/stores')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAddStore;
