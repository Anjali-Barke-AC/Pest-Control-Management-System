import React from 'react';

export default function Navbar({ activePage, setActivePage, user, onLogout }) {
  const isDashboard = user && (activePage === 'customer-dashboard' || activePage === 'admin-dashboard');

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => setActivePage('home')}>
        <i className="fas fa-shield-virus"></i>
        <span>OM Enterprises</span>
      </div>

      {!isDashboard ? (
        <>
          <div className="nav-links">
            <button
              className={`nav-link ${activePage === 'home' ? 'active' : ''}`}
              onClick={() => setActivePage('home')}
            >
              Home
            </button>
            <button
              className={`nav-link ${activePage === 'about' ? 'active' : ''}`}
              onClick={() => setActivePage('about')}
            >
              About Us
            </button>
            <button
              className={`nav-link ${activePage === 'services-info' ? 'active' : ''}`}
              onClick={() => setActivePage('services-info')}
            >
              Services
            </button>
            <button
              className={`nav-link ${activePage === 'contact' ? 'active' : ''}`}
              onClick={() => setActivePage('contact')}
            >
              Contact
            </button>
          </div>

          <div className="nav-auth">
            <button className="btn btn-outline" onClick={() => setActivePage('customer-login')}>
              <i className="fas fa-user"></i> Customer Login
            </button>
            <button className="btn btn-primary" onClick={() => setActivePage('admin-login')}>
              <i className="fas fa-user-shield"></i> Admin Login
            </button>
          </div>
        </>
      ) : (
        <div className="nav-auth">
          <span style={{ fontWeight: 600, color: 'var(--text-light)', alignSelf: 'center' }}>
            Logged in as {user.data?.customerName || user.data?.adminName || user.role}
          </span>
          <button className="btn btn-outline" onClick={onLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      )}
    </nav>
  );
}
