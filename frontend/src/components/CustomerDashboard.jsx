import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function CustomerDashboard({ user, onLogout, showToast }) {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profile, setProfile] = useState(user.data || null);
  const [loading, setLoading] = useState(false);

  // Booking Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookLoading, setBookLoading] = useState(false);
  const [bookError, setBookError] = useState('');

  // Add Address Modal State
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddressText, setNewAddressText] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState('');

  useEffect(() => {
    loadServices();
    loadAddresses();
    loadBookings();
  }, []);

  const loadServices = async () => {
    try {
      const data = await api.getPublicServices();
      setServices((data.services || []).filter((s) => s.isActive !== false));
    } catch (err) {
      console.error(err);
    }
  };

  const loadAddresses = async () => {
    try {
      const data = await api.getAddresses(user.token);
      setAddresses(data.addresses || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadBookings = async () => {
    try {
      const data = await api.getMyBookings(user.token);
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    }
  };

  const openBookModal = (service) => {
    setSelectedService(service);
    setSelectedAddressId(addresses.length > 0 ? addresses[0].addressId : '');
    const today = new Date().toISOString().split('T')[0];
    setBookingDate(today);
    setBookError('');
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!selectedAddressId) {
      setBookError('Please select or add an address first.');
      return;
    }
    setBookLoading(true);
    setBookError('');

    try {
      await api.createBooking(
        {
          serviceId: selectedService.serviceId,
          addressId: parseInt(selectedAddressId),
          bookingDate
        },
        user.token
      );
      showToast('Booking submitted successfully!');
      setSelectedService(null);
      loadBookings();
      setActiveTab('bookings');
    } catch (err) {
      setBookError(err.message);
    } finally {
      setBookLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.cancelBooking(bookingId, user.token);
      showToast('Booking cancelled');
      loadBookings();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddressText.trim()) return;
    setAddressLoading(true);
    setAddressError('');

    try {
      await api.addAddress(newAddressText.trim(), user.token);
      showToast('Address added successfully!');
      setNewAddressText('');
      setShowAddressModal(false);
      loadAddresses();
    } catch (err) {
      setAddressError(err.message);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.deleteAddress(addressId, user.token);
      showToast('Address deleted');
      loadAddresses();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div>
      <div className="dashboard-header">
        <h1>
          <i className="fas fa-user-circle"></i>
          Welcome, {profile?.customerName || 'Customer'}
        </h1>
        {/* <button className="btn btn-outline" onClick={onLogout}>
          <i className="fas fa-sign-out-alt"></i> Logout
        </button> */}
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          <i className="fas fa-concierge-bell"></i> Available Services
        </button>
        <button
          className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          <i className="fas fa-calendar-check"></i> My Bookings ({bookings.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'addresses' ? 'active' : ''}`}
          onClick={() => setActiveTab('addresses')}
        >
          <i className="fas fa-map-marker-alt"></i> My Addresses ({addresses.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <i className="fas fa-id-card"></i> My Profile
        </button>
      </div>

      <div className="tab-content">
        {/* TAB 1: SERVICES */}
        {activeTab === 'services' && (
          <div>
            <h2>Select a Pest Control Service</h2>
            <div className="services-grid">
              {services.map((s) => (
                <div key={s.serviceId} className="service-card">
                  <h3><i className="fas fa-shield-virus"></i> {s.serviceName}</h3>
                  <div className="price">₹{parseFloat(s.price).toFixed(0)}</div>
                  <p>{s.description}</p>
                  <div className="service-meta">
                    <span><i className="fas fa-shield-alt"></i> {s.validity} Days Warranty</span>
                  </div>
                  <button className="btn btn-primary btn-block" onClick={() => openBookModal(s)}>
                    <i className="fas fa-calendar-plus"></i> Book Service
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: BOOKINGS */}
        {activeTab === 'bookings' && (
          <div>
            <h2>My Booking History</h2>
            {bookings.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-calendar-times"></i>
                <p>You have not made any service bookings yet.</p>
                <button className="btn btn-primary" onClick={() => setActiveTab('services')} style={{ marginTop: '12px' }}>
                  Browse Services
                </button>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Service Name</th>
                      <th>Price</th>
                      <th>Scheduled Date</th>
                      <th>Address</th>
                      <th>Status</th>
                      <th>Expiry</th>
                      <th>Remaining</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b, i) => (
                      <tr key={b.bookingId}>
                        <td>{i + 1}</td>
                        <td><strong>{b.service?.serviceName}</strong></td>
                        <td>₹{parseFloat(b.price).toFixed(0)}</td>
                        <td>{new Date(b.bookingDate).toLocaleDateString('en-IN')}</td>
                        <td>{b.address?.address || '-'}</td>
                        <td>
                          <span className={`status-badge status-${b.status}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>{b.expiryDate ? new Date(b.expiryDate).toLocaleDateString('en-IN') : '-'}</td>
                        <td>
                          {b.remainingDays !== undefined && b.remainingDays !== null ? (
                            b.isExpired ? (
                              <span style={{ color: 'red', fontWeight: 600 }}>Expired</span>
                            ) : (
                              `${b.remainingDays} days`
                            )
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>
                          {b.status === 'PENDING' ? (
                            <button className="btn btn-danger btn-sm" onClick={() => handleCancelBooking(b.bookingId)}>
                              <i className="fas fa-times"></i> Cancel
                            </button>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ADDRESSES */}
        {activeTab === 'addresses' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2>Saved Service Addresses</h2>
              <button className="btn btn-primary" onClick={() => setShowAddressModal(true)}>
                <i className="fas fa-plus"></i> Add New Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-map-marked-alt"></i>
                <p>No addresses added yet. Add an address to proceed with bookings.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Full Address</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {addresses.map((a, i) => (
                      <tr key={a.addressId}>
                        <td>{i + 1}</td>
                        <td>{a.address}</td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAddress(a.addressId)}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PROFILE */}
        {activeTab === 'profile' && (
          <div>
            <h2>Customer Profile</h2>
            <div className="auth-card" style={{ maxWidth: '500px', marginTop: '20px' }}>
              <div className="form-group">
                <label>Customer Name</label>
                <input type="text" value={profile?.customerName || ''} disabled />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="text" value={profile?.phoneNo || ''} disabled />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="text" value={profile?.email || 'Not specified'} disabled />
              </div>
              <div className="form-group">
                <label>Account Type</label>
                <input type="text" value={profile?.customerType || ''} disabled />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: BOOK SERVICE */}
      {selectedService && (
        <div className="modal" onClick={() => setSelectedService(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="modal-close" onClick={() => setSelectedService(null)}>&times;</span>
            <h2><i className="fas fa-calendar-plus"></i> Book {selectedService.serviceName}</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '16px' }}>
              Price: ₹{parseFloat(selectedService.price).toFixed(0)} • Warranty: {selectedService.validity} days
            </p>

            <form onSubmit={handleCreateBooking}>
              <div className="form-group">
                <label>Select Address *</label>
                {addresses.length === 0 ? (
                  <div style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>
                    No addresses available. Please{' '}
                    <span
                      style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
                      onClick={() => {
                        setSelectedService(null);
                        setActiveTab('addresses');
                        setShowAddressModal(true);
                      }}
                    >
                      add an address first
                    </span>.
                  </div>
                ) : (
                  <select
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    required
                  >
                    {addresses.map((a) => (
                      <option key={a.addressId} value={a.addressId}>
                        {a.address}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label>Preferred Date *</label>
                <input
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>

              {bookError && <div className="error-msg">{bookError}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={bookLoading || addresses.length === 0}
                style={{ marginTop: '16px' }}
              >
                {bookLoading ? 'Submitting...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD ADDRESS */}
      {showAddressModal && (
        <div className="modal" onClick={() => setShowAddressModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="modal-close" onClick={() => setShowAddressModal(false)}>&times;</span>
            <h2><i className="fas fa-map-marker-alt"></i> Add Service Address</h2>
            <form onSubmit={handleAddAddress}>
              <div className="form-group" style={{ marginTop: '16px' }}>
                <label>Complete Address</label>
                <textarea
                  rows="3"
                  placeholder="e.g. Flat 302, Green Valley Apartments, Near City Park"
                  value={newAddressText}
                  onChange={(e) => setNewAddressText(e.target.value)}
                  required
                />
              </div>

              {addressError && <div className="error-msg">{addressError}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={addressLoading}
                style={{ marginTop: '16px' }}
              >
                {addressLoading ? 'Saving...' : 'Save Address'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
