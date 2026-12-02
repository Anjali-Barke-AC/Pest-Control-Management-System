import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ServicesInfo({ setActivePage }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getPublicServices();
      setServices(data.services || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <h1>Our Pest Control Services</h1>
        <p>Expert treatments designed to eliminate pests and keep them away</p>
      </section>

      {loading && (
        <div className="loading">
          <i className="fas fa-spinner fa-spin fa-2x"></i>
          <p>Loading services...</p>
        </div>
      )}

      {error && (
        <div className="empty-state">
          <i className="fas fa-exclamation-triangle"></i>
          <p>{error}</p>
          <button className="btn btn-outline" onClick={loadServices} style={{ marginTop: '12px' }}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && services.length === 0 && (
        <div className="empty-state">
          <i className="fas fa-concierge-bell"></i>
          <p>No services found in database.</p>
        </div>
      )}

      {!loading && !error && services.length > 0 && (
        <div className="services-info-grid">
          {services
            .filter((s) => s.isActive !== false)
            .map((s) => (
              <div key={s.serviceId} className="service-info-card">
                <h3><i className="fas fa-shield-virus"></i> {s.serviceName}</h3>
                <div className="service-meta">
                  <span><i className="fas fa-rupee-sign"></i> ₹{parseFloat(s.price).toFixed(0)}</span>
                  <span><i className="fas fa-calendar-check"></i> {s.validity} Days Warranty</span>
                </div>
                <p>{s.description}</p>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: '20px' }}
                  onClick={() => setActivePage('customer-login')}
                >
                  <i className="fas fa-calendar-plus"></i> Book Now
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
