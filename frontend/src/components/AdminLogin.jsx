import React, { useState } from 'react';
import { api } from '../api';

export default function AdminLogin({ onLoginSuccess, setActivePage, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.adminLogin({
        email: email.trim(),
        password
      });
      showToast('Admin login successful!');
      onLoginSuccess({
        token: data.token,
        role: 'ADMIN',
        data: data.admin
      });
      setActivePage('admin-dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card admin-auth">
        <h2><i className="fas fa-user-shield"></i> Admin Portal</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Admin Email</label>
            <input
              type="email"
              placeholder="e.g. admin@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><i className="fas fa-spinner fa-spin"></i> Authenticating...</> : 'Login as Admin'}
          </button>
        </form>

        {error && <div className="error-msg">{error}</div>}

        <p className="auth-switch" style={{ marginTop: '20px' }}>
          Back to <span onClick={() => setActivePage('home')}>Homepage</span>
        </p>
      </div>
    </section>
  );
}
