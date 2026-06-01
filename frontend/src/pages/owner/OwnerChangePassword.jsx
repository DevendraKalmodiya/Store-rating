import React, { useState } from 'react';
import api from '../../utils/api';
import { validatePassword } from '../../utils/validators';

const OwnerChangePassword = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Current password is required';
    const pwErr = validatePassword(form.newPassword);
    if (pwErr) errs.newPassword = pwErr;
    if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;
    setLoading(true);
    try {
      await api.put('/auth/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess('Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Change Password</h2>
        <p>Update your account password</p>
      </div>

      <div className="card" style={{ maxWidth: 440 }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password <span className="required">*</span></label>
            <input
              className={`form-input${errors.currentPassword ? ' error' : ''}`}
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder="Your current password"
            />
            {errors.currentPassword && <p className="form-error">{errors.currentPassword}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">New Password <span className="required">*</span></label>
            <input
              className={`form-input${errors.newPassword ? ' error' : ''}`}
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="8-16 chars, 1 uppercase, 1 special"
            />
            {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password <span className="required">*</span></label>
            <input
              className={`form-input${errors.confirmPassword ? ' error' : ''}`}
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat new password"
            />
            {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OwnerChangePassword;
