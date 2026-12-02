import React, { useState } from 'react';
import { api } from '../api';

export default function CustomerLogin({ onLoginSuccess, setActivePage, showToast }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.customerLogin({
        identifier: identifier.trim(),
        password
      });
      showToast('Login successful!');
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
        <h2><i className="fas fa-user"></i> Customer Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email or Phone Number</label>
            <input
              type="text"
              placeholder="e.g. 9876543210 or user@example.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Logging in...</> : 'Login'}
          </button>
        </form>

        {error && <div className="error-msg">{error}</div>}

        <p className="auth-switch">
          Don't have an account?{' '}
          <span onClick={() => setActivePage('customer-register')}>Register here</span>
        </p>
      </div>
    </section>
  );
}
