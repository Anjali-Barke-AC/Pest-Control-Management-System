import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import About from './components/About';
import ServicesInfo from './components/ServicesInfo';
import Contact from './components/Contact';
import CustomerLogin from './components/CustomerLogin';
import CustomerRegister from './components/CustomerRegister';
import AdminLogin from './components/AdminLogin';
import CustomerDashboard from './components/CustomerDashboard';
import AdminDashboard from './components/AdminDashboard';
import Toast from './components/Toast';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('omUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState(() => {
    const saved = localStorage.getItem('omUser');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        if (u.role === 'CUSTOMER') return 'customer-dashboard';
        if (u.role === 'ADMIN') return 'admin-dashboard';
      } catch {}
    }
    return 'home';
  });

  const [toast, setToast] = useState(null);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('omUser', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('omUser');
    showToast('Logged out successfully');
    setActivePage('home');
  };

  // Keep active page in sync if logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'CUSTOMER' && activePage !== 'customer-dashboard') {
        setActivePage('customer-dashboard');
      } else if (user.role === 'ADMIN' && activePage !== 'admin-dashboard') {
        setActivePage('admin-dashboard');
      }
    }
  }, [user]);

  return (
    <div>
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        onLogout={handleLogout}
      />

      <main>
        {activePage === 'home' && <Home setActivePage={setActivePage} />}
        {activePage === 'about' && <About />}
        {activePage === 'services-info' && <ServicesInfo setActivePage={setActivePage} />}
        {activePage === 'contact' && <Contact />}

        {activePage === 'customer-login' && (
          <CustomerLogin
            onLoginSuccess={handleLoginSuccess}
            setActivePage={setActivePage}
            showToast={showToast}
          />
        )}

        {activePage === 'customer-register' && (
          <CustomerRegister
            onLoginSuccess={handleLoginSuccess}
            setActivePage={setActivePage}
            showToast={showToast}
          />
        )}

        {activePage === 'admin-login' && (
          <AdminLogin
            onLoginSuccess={handleLoginSuccess}
            setActivePage={setActivePage}
            showToast={showToast}
          />
        )}

        {activePage === 'customer-dashboard' && user?.role === 'CUSTOMER' && (
          <CustomerDashboard
            user={user}
            onLogout={handleLogout}
            showToast={showToast}
          />
        )}

        {activePage === 'admin-dashboard' && user?.role === 'ADMIN' && (
          <AdminDashboard
            user={user}
            onLogout={handleLogout}
            showToast={showToast}
          />
        )}
      </main>

      <Toast toast={toast} />

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} OM Enterprises — Pest Control Services. All rights reserved.</p>
      </footer>
    </div>
  );
}
