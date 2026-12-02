import React from 'react';

export default function Home({ setActivePage }) {
  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <h1>Professional Pest Control Services</h1>
          <p>
            Protecting your home and business from unwanted pests. Safe, effective, and eco-friendly solutions by OM Enterprises.
          </p>
          <div className="hero-buttons">
            <button className="btn btn-primary btn-lg" onClick={() => setActivePage('customer-login')}>
              <i className="fas fa-calendar-plus"></i> Book a Service
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => setActivePage('services-info')}>
              <i className="fas fa-list"></i> Our Services
            </button>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <i className="fas fa-bug fa-3x"></i>
          <h3>Complete Pest Removal</h3>
          <p>From cockroaches and bedbugs to termites, we handle all pests with guaranteed results.</p>
        </div>
        <div className="feature-card">
          <i className="fas fa-leaf fa-3x"></i>
          <h3>Eco-Friendly Solutions</h3>
          <p>We use odorless, environmentally safe treatments that are completely harmless to your family and pets.</p>
        </div>
        <div className="feature-card">
          <i className="fas fa-clock fa-3x"></i>
          <h3>Quick Scheduling</h3>
          <p>Select your convenient date and time. Our certified technicians arrive on schedule.</p>
        </div>
        <div className="feature-card">
          <i className="fas fa-certificate fa-3x"></i>
          <h3>Service Warranty</h3>
          <p>Enjoy comprehensive service warranties up to 365 days with ongoing protection.</p>
        </div>
      </section>

      <section className="stats-section">
        <div className="stat"><h2>500+</h2><p>Satisfied Clients</p></div>
        <div className="stat"><h2>6+</h2><p>Specialized Services</p></div>
        <div className="stat"><h2>98%</h2><p>Satisfaction Rate</p></div>
        <div className="stat"><h2>365</h2><p>Days Max Warranty</p></div>
      </section>
    </div>
  );
}
