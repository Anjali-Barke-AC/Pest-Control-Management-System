import React from 'react';

export default function About() {
  return (
    <div>
      <section className="page-header">
        <h1>About OM Enterprises</h1>
        <p>Your trusted and certified partner in modern pest control</p>
      </section>

      <section className="about-content">
        <div className="about-text">
          <h2>Who We Are</h2>
          <p>
            OM Enterprises is a premier pest management enterprise delivering comprehensive pest control solutions across residential, domestic, and commercial establishments.
          </p>

          <h2>Our Mission</h2>
          <p>
            To safeguard health and property through eco-conscious, science-backed extermination and prevention methodologies tailored for homes, restaurants, warehouses, and offices.
          </p>

          <h2>Why Choose OM Enterprises?</h2>
          <ul className="about-list">
            <li><i className="fas fa-check-circle"></i> Certified and background-verified technicians</li>
            <li><i className="fas fa-check-circle"></i> Odorless, human and pet-safe chemicals</li>
            <li><i className="fas fa-check-circle"></i> Transparent upfront pricing without hidden charges</li>
            <li><i className="fas fa-check-circle"></i> Documented warranty coverage and free re-treatments</li>
            <li><i className="fas fa-check-circle"></i> Support for Domestic & Commercial clients</li>
          </ul>
        </div>

        <div className="about-image">
          <div className="about-img-placeholder">
            <i className="fas fa-shield-virus fa-5x"></i>
            <h3>OM Enterprises</h3>
            <p>Pest Control Professionals</p>
          </div>
        </div>
      </section>
    </div>
  );
}
