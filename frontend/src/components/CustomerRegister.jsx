import React, { useState } from 'react';
import { api } from '../api';

export default function CustomerRegister({ onLoginSuccess, setActivePage, showToast }) {
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phoneNo: '',
    password: '',
    customerType: 'DOMESTIC'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customerName: form.customerName.trim(),
        phoneNo: form.phoneNo.trim(),
        password: form.password,
        customerType: form.customerType
      };
      if (form.email.trim()) {
        payload.email = form.email.trim();
      }

      const data = await api.customerRegister(payload);
      showToast('Registration successful!');
      onLoginSuccess({
        token: data.token,
        role: 'CUSTOMER',
        data: data.customer
      });
      setActivePage('customer-dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <h2><i className="fas fa-user-plus"></i> Register as Customer</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="customerName"
              placeholder="Enter your name"
              value={form.customerName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phoneNo"
              placeholder="e.g. 9876543210"
              value={form.phoneNo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address (Optional)</label>
            <input
              type="email"
              name="email"
              placeholder="e.g. customer@example.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Password * (min 8 chars)</label>
            <input
              type="password"
              name="password"
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
            />
          </div>

          <div className="form-group">
            <label>Customer Type *</label>
            <select name="customerType" value={form.customerType} onChange={handleChange} required>
              <option value="DOMESTIC">Domestic (Home / Residential)</option>
              <option value="COMMERCIAL">Commercial (Office / Restaurant / Warehouse)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Registering...</> : 'Register'}
          </button>
        </form>

        {error && <div className="error-msg">{error}</div>}

        <p className="auth-switch">
          Already registered?{' '}
          <span onClick={() => setActivePage('customer-login')}>Login here</span>
        </p>
      </div>
    </section>
  );
}
