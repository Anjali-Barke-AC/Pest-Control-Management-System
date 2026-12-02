import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminDashboard({ user, onLogout, showToast }) {
  const [activeTab, setActiveTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  // Status Change Modal
  const [editingBooking, setEditingBooking] = useState(null);
  const [newStatus, setNewStatus] = useState('PENDING');
  const [statusLoading, setStatusLoading] = useState(false);

  // Add Service Modal
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    price: '',
    validity: 30
  });
  const [serviceLoading, setServiceLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');

  useEffect(() => {
    loadCustomers();
    loadBookings();
    loadServices();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await api.getAdminCustomers(user.token);
      setCustomers(data.customers || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadBookings = async (filter = statusFilter) => {
    try {
      const data = await api.getAdminBookings(filter, user.token);
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadServices = async () => {
    try {
      const data = await api.getAdminServices(user.token);
      setServices(data.services || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFilterChange = (e) => {
    const val = e.target.value;
    setStatusFilter(val);
    loadBookings(val);
  };

  const openStatusModal = (booking) => {
    setEditingBooking(booking);
    setNewStatus(booking.status);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setStatusLoading(true);

    try {
      await api.updateBookingStatus(editingBooking.bookingId, newStatus, user.token);
      showToast('Booking status updated!');
      setEditingBooking(null);
      loadBookings();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setStatusLoading(false);
    }
  };

  const handleCompleteBooking = async (bookingId) => {
    if (!window.confirm('Mark this booking as completed? This will calculate validity and expiry date automatically.')) return;
    try {
      await api.completeBooking(bookingId, user.token);
      showToast('Booking completed successfully! Expiry date set.');
      loadBookings();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setServiceLoading(true);
    setServiceError('');

    try {
      await api.addService(
        {
          name: serviceForm.name.trim(),
          description: serviceForm.description.trim(),
          price: parseFloat(serviceForm.price),
          validity: parseInt(serviceForm.validity) || 30
        },
        user.token
      );
      showToast('New service added!');
      setShowAddServiceModal(false);
      setServiceForm({ name: '', description: '', price: '', validity: 30 });
      loadServices();
    } catch (err) {
      setServiceError(err.message);
    } finally {
      setServiceLoading(false);
    }
  };

  const handleToggleService = async (serviceId, currentActive) => {
    try {
      await api.toggleServiceStatus(serviceId, !currentActive, user.token);
      showToast(`Service ${!currentActive ? 'activated' : 'deactivated'}!`);
      loadServices();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div>
      <div className="dashboard-header admin-header">
        <h1>
          <i className="fas fa-user-shield"></i>
          Admin Panel — {user.data?.adminName || 'Admin'}
        </h1>
        {/* <button className="btn btn-outline" onClick={onLogout}>
          <i className="fas fa-sign-out-alt"></i> Logout
        </button> */}
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => setActiveTab('customers')}
        >
          <i className="fas fa-users"></i> Registered Customers ({customers.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          <i className="fas fa-clipboard-list"></i> All Service Requests ({bookings.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          <i className="fas fa-cogs"></i> Manage Services ({services.length})
        </button>
      </div>

      <div className="tab-content">
        {/* TAB 1: CUSTOMERS */}
        {activeTab === 'customers' && (
          <div>
            <h2>All Registered Customers</h2>
            {customers.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-users-slash"></i>
                <p>No registered customers found in the system.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Customer ID</th>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Account Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c, i) => (
                      <tr key={c.customerId}>
                        <td>{i + 1}</td>
                        <td>#{c.customerId}</td>
                        <td><strong>{c.customerName}</strong></td>
                        <td>{c.phoneNo}</td>
                        <td>{c.email || '-'}</td>
                        <td>
                          <span className={`status-badge status-${c.customerType === 'COMMERCIAL' ? 'CONFIRMED' : 'COMPLETED'}`}>
                            {c.customerType}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SERVICE REQUESTS */}
        {activeTab === 'bookings' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2>All Service Requests / Bookings</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontWeight: 600 }}>Filter Status:</label>
                <select
                  value={statusFilter}
                  onChange={handleFilterChange}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1.5px solid var(--border)' }}
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>

            {bookings.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-clipboard"></i>
                <p>No service requests matching the criteria.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Service</th>
                      <th>Price</th>
                      <th>Address</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Completed</th>
                      <th>Expiry</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.bookingId}>
                        <td>#{b.bookingId}</td>
                        <td><strong>{b.customer?.customerName}</strong></td>
                        <td>{b.customer?.phoneNo}</td>
                        <td>{b.service?.serviceName}</td>
                        <td>₹{parseFloat(b.price).toFixed(0)}</td>
                        <td title={b.address?.address}>
                          {b.address?.address ? (b.address.address.length > 25 ? b.address.address.slice(0, 25) + '...' : b.address.address) : '-'}
                        </td>
                        <td>{new Date(b.bookingDate).toLocaleDateString('en-IN')}</td>
                        <td>
                          <span className={`status-badge status-${b.status}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>{b.completedAt ? new Date(b.completedAt).toLocaleDateString('en-IN') : '-'}</td>
                        <td>{b.expiryDate ? new Date(b.expiryDate).toLocaleDateString('en-IN') : '-'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {b.status !== 'COMPLETED' && b.status !== 'CANCELLED' && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => openStatusModal(b)}
                              >
                                <i className="fas fa-edit"></i> Change Status
                              </button>
                            )}
                            {b.status === 'CONFIRMED' && (
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => handleCompleteBooking(b.bookingId)}
                              >
                                <i className="fas fa-check"></i> Complete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MANAGE SERVICES */}
        {activeTab === 'services' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2>Manage Services Catalog</h2>
              <button className="btn btn-primary" onClick={() => setShowAddServiceModal(true)}>
                <i className="fas fa-plus"></i> Add New Service
              </button>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Service Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Validity</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s, i) => (
                    <tr key={s.serviceId}>
                      <td>{i + 1}</td>
                      <td><strong>{s.serviceName}</strong></td>
                      <td>{s.description}</td>
                      <td>₹{parseFloat(s.price).toFixed(0)}</td>
                      <td>{s.validity} days</td>
                      <td>
                        {s.isActive ? (
                          <span style={{ color: 'var(--success)', fontWeight: 600 }}>Active</span>
                        ) : (
                          <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Inactive</span>
                        )}
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${s.isActive ? 'btn-warning' : 'btn-success'}`}
                          onClick={() => handleToggleService(s.serviceId, s.isActive)}
                        >
                          <i className={`fas fa-${s.isActive ? 'ban' : 'check'}`}></i>{' '}
                          {s.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: UPDATE STATUS */}
      {editingBooking && (
        <div className="modal" onClick={() => setEditingBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="modal-close" onClick={() => setEditingBooking(null)}>&times;</span>
            <h2><i className="fas fa-edit"></i> Change Service Request Status</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '16px' }}>
              Booking #{editingBooking.bookingId} — {editingBooking.service?.serviceName}
            </p>

            <form onSubmit={handleUpdateStatus}>
              <div className="form-group">
                <label>Select New Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} required>
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={statusLoading}
                style={{ marginTop: '16px' }}
              >
                {statusLoading ? 'Updating...' : 'Update Status'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD SERVICE */}
      {showAddServiceModal && (
        <div className="modal" onClick={() => setShowAddServiceModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="modal-close" onClick={() => setShowAddServiceModal(false)}>&times;</span>
            <h2><i className="fas fa-plus-circle"></i> Add New Pest Control Service</h2>
            <form onSubmit={handleAddService}>
              <div className="form-group" style={{ marginTop: '16px' }}>
                <label>Service Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Mosquito Fogging & Eradication"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows="3"
                  placeholder="Detailed description of treatment and methods"
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Price (₹) *</label>
                <input
                  type="number"
                  placeholder="e.g. 1999"
                  min="1"
                  step="0.01"
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Validity (Days) *</label>
                <input
                  type="number"
                  min="1"
                  value={serviceForm.validity}
                  onChange={(e) => setServiceForm({ ...serviceForm, validity: e.target.value })}
                  required
                />
              </div>

              {serviceError && <div className="error-msg">{serviceError}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={serviceLoading}
                style={{ marginTop: '16px' }}
              >
                {serviceLoading ? 'Adding...' : 'Add Service'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
