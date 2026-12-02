import React from 'react';

export default function Contact() {
  return (
    <div>
      <section className="page-header">
        <h1>Contact Us</h1>
        <p>Get in touch with our team for emergency service or free consultation</p>
      </section>

      <section className="contact-content">
        <div className="contact-info">
          <div className="contact-item">
            <i className="fas fa-phone fa-2x"></i>
            <h3>Phone Support</h3>
            <p>+91 98765 43210</p>
          </div>
          <div className="contact-item">
            <i className="fas fa-envelope fa-2x"></i>
            <h3>Email</h3>
            <p>support@omenterprises.com</p>
          </div>
          <div className="contact-item">
            <i className="fas fa-map-marker-alt fa-2x"></i>
            <h3>Headquarters</h3>
            <p>123 OM Tower, MG Road, City Center</p>
          </div>
          <div className="contact-item">
            <i className="fas fa-clock fa-2x"></i>
            <h3>Working Hours</h3>
            <p>Mon - Sat: 8:00 AM - 8:00 PM</p>
          </div>
        </div>
      </section>
    </div>
  );
}
