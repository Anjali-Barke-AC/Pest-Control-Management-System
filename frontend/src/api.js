const API_BASE = 'http://localhost:5000';

export async function request(endpoint, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Make sure it is running on port 5000.');
    }
    throw err;
  }
}

export const api = {
  // Public
  getPublicServices: () => request('/api/services'),

  // Auth
  customerRegister: (data) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  customerLogin: (data) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  adminLogin: (data) => request('/api/admin/login', { method: 'POST', body: JSON.stringify(data) }),

  // Customer Actions
  getCustomerProfile: (token) => request('/api/customers/profile', {}, token),
  getAddresses: (token) => request('/api/customers/addresses', {}, token),
  addAddress: (address, token) => request('/api/customers/addresses', { method: 'POST', body: JSON.stringify({ address }) }, token),
  deleteAddress: (id, token) => request(`/api/customers/addresses/${id}`, { method: 'DELETE' }, token),
  createBooking: (data, token) => request('/api/bookings', { method: 'POST', body: JSON.stringify(data) }, token),
  getMyBookings: (token) => request('/api/bookings/my-bookings', {}, token),
  cancelBooking: (id, token) => request(`/api/bookings/${id}/cancel`, { method: 'PATCH' }, token),

  // Admin Actions
  getAdminProfile: (token) => request('/api/admin/profile', {}, token),
  getAdminCustomers: (token) => request('/api/admin/customers', {}, token),
  getAdminBookings: (status, token) => request(`/api/admin/bookings${status ? `?status=${status}` : ''}`, {}, token),
  updateBookingStatus: (id, status, token) => request(`/api/admin/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, token),
  completeBooking: (id, token) => request(`/api/bookings/${id}/complete`, { method: 'PATCH' }, token),
  getAdminServices: (token) => request('/api/admin/services', {}, token),
  addService: (data, token) => request('/api/admin/services', { method: 'POST', body: JSON.stringify(data) }, token),
  toggleServiceStatus: (id, isActive, token) => request(`/api/admin/services/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }, token)
};
