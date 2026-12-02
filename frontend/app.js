// ============================================================
// OM ENTERPRISES — FRONTEND APPLICATION
// Matches the actual backend API (Prisma + MariaDB)
// ============================================================

const API_BASE = 'http://localhost:5000';

// ============================================================
// STATE
// ============================================================
let currentUser = null; // { token, role: 'CUSTOMER'|'ADMIN', data: {...} }

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show' + (isError ? ' error' : '');
    setTimeout(() => { toast.className = 'toast'; }, 3000);
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
    });
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getHeaders() {
    const h = { 'Content-Type': 'application/json' };
    if (currentUser && currentUser.token) {
        h['Authorization'] = `Bearer ${currentUser.token}`;
    }
    return h;
}

async function apiCall(endpoint, options = {}) {
    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers: { ...getHeaders(), ...(options.headers || {}) }
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || data.error || `Request failed (${res.status})`);
        }
        return data;
    } catch (err) {
        if (err.message === 'Failed to fetch') {
            throw new Error('Cannot connect to server. Make sure the backend is running on port 5000.');
        }
        throw err;
    }
}

// ============================================================
// PAGE NAVIGATION
// ============================================================

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(`page-${pageId}`);
    if (page) page.classList.add('active');

    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-link[data-page="${pageId}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Show/hide nav elements based on dashboard
    const navLinks = document.getElementById('mainNavLinks');
    const navAuth = document.getElementById('mainNavAuth');
    const isDashboard = pageId === 'customer-dashboard' || pageId === 'admin-dashboard';
    navLinks.style.display = isDashboard ? 'none' : '';
    navAuth.style.display = isDashboard ? 'none' : '';

    // Load data when pages activate
    if (pageId === 'services-info') loadPublicServices();
    if (pageId === 'customer-dashboard') loadCustomerDashboard();
    if (pageId === 'admin-dashboard') loadAdminDashboard();

    window.scrollTo(0, 0);
}

function toggleMobileMenu() {
    document.getElementById('mobileMenu').classList.toggle('show');
}

// ============================================================
// TAB SWITCHING
// ============================================================

function switchTab(tabId, btn) {
    const tabsContainer = btn.closest('.dashboard-tabs');
    const pageContainer = tabsContainer.parentElement;

    tabsContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    pageContainer.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    const tabContent = document.getElementById(`tab-${tabId}`);
    if (tabContent) tabContent.classList.add('active');

    // Load data
    if (tabId === 'cust-services') loadCustomerServices();
    if (tabId === 'cust-bookings') loadCustomerBookings();
    if (tabId === 'cust-addresses') loadCustomerAddresses();
    if (tabId === 'cust-profile') loadCustomerProfile();
    if (tabId === 'admin-customers') loadAdminCustomers();
    if (tabId === 'admin-requests') loadAdminRequests();
    if (tabId === 'admin-services') loadAdminServices();
}

// ============================================================
// PUBLIC SERVICES
// ============================================================

async function loadPublicServices() {
    const container = document.getElementById('publicServicesList');
    try {
        const data = await apiCall('/api/services');
        const services = data.services || [];
        if (services.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-concierge-bell"></i><p>No services available yet.</p></div>';
            return;
        }
        container.innerHTML = services.filter(s => s.isActive !== false).map(s => `
            <div class="service-info-card">
                <h3><i class="fas fa-bug"></i> ${escapeHtml(s.serviceName)}</h3>
                <div class="service-meta">
                    <span><i class="fas fa-rupee-sign"></i> ₹${parseFloat(s.price).toFixed(0)}</span>
                    <span><i class="fas fa-calendar-check"></i> ${s.validity} days warranty</span>
                </div>
                <p>${escapeHtml(s.description)}</p>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

// ============================================================
// CUSTOMER AUTH
// ============================================================

async function customerLogin(e) {
    e.preventDefault();
    const errDiv = document.getElementById('custLoginError');
    errDiv.textContent = '';
    const btn = document.getElementById('custLoginBtn');
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
        const data = await apiCall('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                identifier: document.getElementById('custLoginIdentifier').value.trim(),
                password: document.getElementById('custLoginPassword').value
            })
        });
        currentUser = { token: data.token, role: 'CUSTOMER', data: data.customer };
        localStorage.setItem('omUser', JSON.stringify(currentUser));
        showToast('Login successful!');
        showPage('customer-dashboard');
    } catch (err) {
        errDiv.textContent = err.message;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Login';
    }
}

async function customerRegister(e) {
    e.preventDefault();
    const errDiv = document.getElementById('custRegError');
    errDiv.textContent = '';
    const btn = document.getElementById('custRegBtn');
    btn.disabled = true;
    btn.textContent = 'Registering...';

    try {
        const data = await apiCall('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                customerName: document.getElementById('custRegName').value.trim(),
                email: document.getElementById('custRegEmail').value.trim() || undefined,
                phoneNo: document.getElementById('custRegPhone').value.trim(),
                password: document.getElementById('custRegPassword').value,
                customerType: document.getElementById('custRegType').value
            })
        });
        currentUser = { token: data.token, role: 'CUSTOMER', data: data.customer };
        localStorage.setItem('omUser', JSON.stringify(currentUser));
        showToast('Registration successful!');
        showPage('customer-dashboard');
    } catch (err) {
        errDiv.textContent = err.message;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Register';
    }
}

// ============================================================
// ADMIN AUTH
// ============================================================

async function adminLogin(e) {
    e.preventDefault();
    const errDiv = document.getElementById('adminLoginError');
    errDiv.textContent = '';
    const btn = document.getElementById('adminLoginBtn');
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
        const data = await apiCall('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({
                email: document.getElementById('adminLoginEmail').value.trim(),
                password: document.getElementById('adminLoginPassword').value
            })
        });
        currentUser = { token: data.token, role: 'ADMIN', data: data.admin };
        localStorage.setItem('omUser', JSON.stringify(currentUser));
        showToast('Admin login successful!');
        showPage('admin-dashboard');
    } catch (err) {
        errDiv.textContent = err.message;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Login as Admin';
    }
}

// ============================================================
// LOGOUT
// ============================================================

function logout() {
    currentUser = null;
    localStorage.removeItem('omUser');
    showToast('Logged out successfully');
    showPage('home');
}

// ============================================================
// CUSTOMER DASHBOARD
// ============================================================

function loadCustomerDashboard() {
    if (!currentUser || currentUser.role !== 'CUSTOMER') {
        showPage('customer-login');
        return;
    }
    document.getElementById('custDashName').textContent = currentUser.data.customerName || 'Customer';
    loadCustomerServices();
}

async function loadCustomerServices() {
    const container = document.getElementById('custServicesList');
    try {
        const data = await apiCall('/api/services');
        const services = (data.services || []).filter(s => s.isActive !== false);
        if (services.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-concierge-bell"></i><p>No services available.</p></div>';
            return;
        }
        container.innerHTML = services.map(s => `
            <div class="service-card">
                <h3><i class="fas fa-bug"></i> ${escapeHtml(s.serviceName)}</h3>
                <p>${escapeHtml(s.description)}</p>
                <div class="price">₹${parseFloat(s.price).toFixed(0)}</div>
                <div class="service-details">
                    <span><i class="fas fa-calendar-check"></i> ${s.validity} days warranty</span>
                </div>
                <button class="btn btn-primary btn-block" onclick="openBookModal(${s.serviceId}, '${escapeHtml(s.serviceName).replace(/'/g, "\\'")}')">
                    <i class="fas fa-calendar-plus"></i> Book This Service
                </button>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

async function loadCustomerBookings() {
    const container = document.getElementById('custBookingsList');
    try {
        const data = await apiCall('/api/bookings/my-bookings');
        const bookings = data.bookings || [];
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>No bookings yet. Book a service to get started!</p></div>';
            return;
        }
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Service</th>
                        <th>Price</th>
                        <th>Booking Date</th>
                        <th>Address</th>
                        <th>Status</th>
                        <th>Completed</th>
                        <th>Expiry</th>
                        <th>Remaining</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${bookings.map((b, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td><strong>${b.service ? escapeHtml(b.service.serviceName) : 'N/A'}</strong></td>
                            <td>₹${parseFloat(b.price).toFixed(0)}</td>
                            <td>${formatDate(b.bookingDate)}</td>
                            <td>${b.address ? escapeHtml(b.address.address) : '-'}</td>
                            <td><span class="status-badge status-${b.status}">${b.status}</span></td>
                            <td>${b.completedAt ? formatDate(b.completedAt) : '-'}</td>
                            <td>${b.expiryDate ? formatDate(b.expiryDate) : '-'}</td>
                            <td>${b.remainingDays !== undefined && b.remainingDays !== null ? (b.isExpired ? '<span style="color:red">Expired</span>' : b.remainingDays + ' days') : '-'}</td>
                            <td>
                                ${b.status === 'PENDING' ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.bookingId})"><i class="fas fa-times"></i> Cancel</button>` : '-'}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

async function loadCustomerAddresses() {
    const container = document.getElementById('custAddressesList');
    try {
        const data = await apiCall('/api/customers/addresses');
        const addresses = data.addresses || [];
        if (addresses.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-map-marker-alt"></i><p>No addresses saved. Add one to start booking services.</p></div>';
            return;
        }
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Address</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${addresses.map((a, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${escapeHtml(a.address)}</td>
                            <td>
                                <button class="btn btn-danger btn-sm" onclick="deleteAddress(${a.addressId})">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

async function loadCustomerProfile() {
    const container = document.getElementById('custProfileCard');
    try {
        const data = await apiCall('/api/customers/profile');
        const c = data.customer;
        container.innerHTML = `
            <div class="profile-item"><label>Name</label><span>${escapeHtml(c.customerName)}</span></div>
            <div class="profile-item"><label>Email</label><span>${escapeHtml(c.email || 'Not set')}</span></div>
            <div class="profile-item"><label>Phone</label><span>${escapeHtml(c.phoneNo)}</span></div>
            <div class="profile-item"><label>Customer Type</label><span>${escapeHtml(c.customerType)}</span></div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

// ============================================================
// BOOK SERVICE
// ============================================================

async function openBookModal(serviceId, serviceName) {
    document.getElementById('bookServiceId').value = serviceId;
    document.getElementById('bookServiceName').textContent = serviceName;
    document.getElementById('bookServiceForm').reset();
    document.getElementById('bookServiceId').value = serviceId; // reset clears it
    document.getElementById('bookError').textContent = '';

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('bookDate').setAttribute('min', today);

    // Load addresses into dropdown
    const select = document.getElementById('bookAddressId');
    select.innerHTML = '<option value="">-- Loading addresses... --</option>';

    try {
        const data = await apiCall('/api/customers/addresses');
        const addresses = data.addresses || [];
        if (addresses.length === 0) {
            select.innerHTML = '<option value="">-- No addresses found. Add one first! --</option>';
        } else {
            select.innerHTML = '<option value="">-- Select an address --</option>' +
                addresses.map(a => `<option value="${a.addressId}">${escapeHtml(a.address)}</option>`).join('');
        }
    } catch (err) {
        select.innerHTML = '<option value="">-- Failed to load addresses --</option>';
    }

    document.getElementById('bookServiceModal').classList.add('show');
}

async function bookService(e) {
    e.preventDefault();
    const errDiv = document.getElementById('bookError');
    errDiv.textContent = '';

    const addressId = document.getElementById('bookAddressId').value;
    if (!addressId) {
        errDiv.textContent = 'Please select an address. Add one first if you have none.';
        return;
    }

    const btn = document.getElementById('bookBtn');
    btn.disabled = true;
    btn.textContent = 'Booking...';

    try {
        await apiCall('/api/bookings', {
            method: 'POST',
            body: JSON.stringify({
                serviceId: parseInt(document.getElementById('bookServiceId').value),
                addressId: parseInt(addressId),
                bookingDate: document.getElementById('bookDate').value
            })
        });
        closeModal('bookServiceModal');
        showToast('Service booked successfully!');
        // Switch to bookings tab
        const bookingsBtn = document.querySelectorAll('#page-customer-dashboard .tab-btn')[1];
        switchTab('cust-bookings', bookingsBtn);
    } catch (err) {
        errDiv.textContent = err.message;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Confirm Booking';
    }
}

async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
        await apiCall(`/api/bookings/${bookingId}/cancel`, { method: 'PATCH' });
        showToast('Booking cancelled successfully');
        loadCustomerBookings();
    } catch (err) {
        showToast(err.message, true);
    }
}

// ============================================================
// ADDRESS MANAGEMENT
// ============================================================

function openAddAddressModal() {
    document.getElementById('addAddressForm').reset();
    document.getElementById('addAddressError').textContent = '';
    document.getElementById('addAddressModal').classList.add('show');
}

async function addAddress(e) {
    e.preventDefault();
    const errDiv = document.getElementById('addAddressError');
    errDiv.textContent = '';

    try {
        await apiCall('/api/customers/addresses', {
            method: 'POST',
            body: JSON.stringify({
                address: document.getElementById('addAddressText').value.trim()
            })
        });
        closeModal('addAddressModal');
        showToast('Address added successfully!');
        loadCustomerAddresses();
    } catch (err) {
        errDiv.textContent = err.message;
    }
}

async function deleteAddress(addressId) {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
        await apiCall(`/api/customers/addresses/${addressId}`, { method: 'DELETE' });
        showToast('Address deleted');
        loadCustomerAddresses();
    } catch (err) {
        showToast(err.message, true);
    }
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================

function loadAdminDashboard() {
    if (!currentUser || currentUser.role !== 'ADMIN') {
        showPage('admin-login');
        return;
    }
    document.getElementById('adminDashName').textContent = currentUser.data.adminName || 'Admin';
    loadAdminCustomers();
}

async function loadAdminCustomers() {
    const container = document.getElementById('adminCustomersList');
    try {
        const data = await apiCall('/api/admin/customers');
        const customers = data.customers || [];
        if (customers.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><p>No registered customers yet.</p></div>';
            return;
        }
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Type</th>
                    </tr>
                </thead>
                <tbody>
                    ${customers.map((c, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${c.customerId}</td>
                            <td><strong>${escapeHtml(c.customerName)}</strong></td>
                            <td>${escapeHtml(c.email || '-')}</td>
                            <td>${escapeHtml(c.phoneNo)}</td>
                            <td><span class="status-badge status-${c.customerType === 'COMMERCIAL' ? 'CONFIRMED' : 'COMPLETED'}">${c.customerType}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

async function loadAdminRequests() {
    const container = document.getElementById('adminRequestsList');
    const statusFilter = document.getElementById('adminBookingFilter').value;
    const query = statusFilter ? `?status=${statusFilter}` : '';

    try {
        const data = await apiCall(`/api/admin/bookings${query}`);
        const bookings = data.bookings || [];
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No bookings found.</p></div>';
            return;
        }
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Booking ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Service</th>
                        <th>Price</th>
                        <th>Address</th>
                        <th>Booking Date</th>
                        <th>Status</th>
                        <th>Completed</th>
                        <th>Expiry</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${bookings.map((b, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${b.bookingId}</td>
                            <td><strong>${b.customer ? escapeHtml(b.customer.customerName) : 'N/A'}</strong></td>
                            <td>${b.customer ? escapeHtml(b.customer.phoneNo) : '-'}</td>
                            <td>${b.service ? escapeHtml(b.service.serviceName) : 'N/A'}</td>
                            <td>₹${parseFloat(b.price).toFixed(0)}</td>
                            <td>${b.address ? escapeHtml(b.address.address).substring(0, 40) + (b.address.address.length > 40 ? '...' : '') : '-'}</td>
                            <td>${formatDate(b.bookingDate)}</td>
                            <td><span class="status-badge status-${b.status}">${b.status}</span></td>
                            <td>${b.completedAt ? formatDate(b.completedAt) : '-'}</td>
                            <td>${b.expiryDate ? formatDate(b.expiryDate) : '-'}</td>
                            <td>
                                ${b.status !== 'COMPLETED' && b.status !== 'CANCELLED' ? `
                                    <button class="btn btn-primary btn-sm" onclick="openStatusModal(${b.bookingId}, '${b.status}')" style="margin-bottom:4px;">
                                        <i class="fas fa-edit"></i> Status
                                    </button>
                                ` : ''}
                                ${b.status === 'CONFIRMED' ? `
                                    <button class="btn btn-success btn-sm" onclick="completeBooking(${b.bookingId})">
                                        <i class="fas fa-check"></i> Complete
                                    </button>
                                ` : ''}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

async function loadAdminServices() {
    const container = document.getElementById('adminServicesList');
    try {
        const data = await apiCall('/api/admin/services');
        const services = data.services || [];
        if (services.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-cogs"></i><p>No services added yet.</p></div>';
            return;
        }
        container.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price (₹)</th>
                        <th>Validity (days)</th>
                        <th>Active</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${services.map((s, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${s.serviceId}</td>
                            <td><strong>${escapeHtml(s.serviceName)}</strong></td>
                            <td title="${escapeHtml(s.description)}">${escapeHtml(s.description).substring(0, 60)}${s.description.length > 60 ? '...' : ''}</td>
                            <td>₹${parseFloat(s.price).toFixed(0)}</td>
                            <td>${s.validity}</td>
                            <td>${s.isActive ? '<span style="color:green">✓ Active</span>' : '<span style="color:red">✗ Inactive</span>'}</td>
                            <td>
                                <button class="btn btn-sm ${s.isActive ? 'btn-warning' : 'btn-success'}" onclick="toggleServiceStatus(${s.serviceId}, ${!s.isActive})">
                                    <i class="fas fa-${s.isActive ? 'ban' : 'check'}"></i> ${s.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>${escapeHtml(err.message)}</p></div>`;
    }
}

// ============================================================
// ADMIN: UPDATE BOOKING STATUS
// ============================================================

function openStatusModal(bookingId, currentStatus) {
    document.getElementById('updateBookingId').value = bookingId;
    document.getElementById('updateStatus').value = currentStatus;
    document.getElementById('updateError').textContent = '';
    document.getElementById('updateStatusModal').classList.add('show');
}

async function updateBookingStatus(e) {
    e.preventDefault();
    const errDiv = document.getElementById('updateError');
    errDiv.textContent = '';

    const bookingId = document.getElementById('updateBookingId').value;
    const status = document.getElementById('updateStatus').value;

    try {
        await apiCall(`/api/admin/bookings/${bookingId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
        closeModal('updateStatusModal');
        showToast('Booking status updated!');
        loadAdminRequests();
    } catch (err) {
        errDiv.textContent = err.message;
    }
}

async function completeBooking(bookingId) {
    if (!confirm('Mark this booking as completed? This will set the expiry date automatically.')) return;
    try {
        await apiCall(`/api/bookings/${bookingId}/complete`, { method: 'PATCH' });
        showToast('Booking completed successfully! Expiry date calculated.');
        loadAdminRequests();
    } catch (err) {
        showToast(err.message, true);
    }
}

// ============================================================
// ADMIN: ADD SERVICE
// ============================================================

function openAddServiceModal() {
    document.getElementById('addServiceForm').reset();
    document.getElementById('addServiceError').textContent = '';
    document.getElementById('addServiceModal').classList.add('show');
}

async function addService(e) {
    e.preventDefault();
    const errDiv = document.getElementById('addServiceError');
    errDiv.textContent = '';

    const body = {
        name: document.getElementById('addServiceName').value.trim(),
        description: document.getElementById('addServiceDesc').value.trim(),
        price: parseFloat(document.getElementById('addServicePrice').value)
    };
    const validity = document.getElementById('addServiceValidity').value;
    if (validity) body.validity = parseInt(validity);

    try {
        await apiCall('/api/admin/services', {
            method: 'POST',
            body: JSON.stringify(body)
        });
        closeModal('addServiceModal');
        showToast('Service added successfully!');
        loadAdminServices();
    } catch (err) {
        errDiv.textContent = err.message;
    }
}

async function toggleServiceStatus(serviceId, isActive) {
    try {
        await apiCall(`/api/admin/services/${serviceId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive })
        });
        showToast(`Service ${isActive ? 'activated' : 'deactivated'}!`);
        loadAdminServices();
    } catch (err) {
        showToast(err.message, true);
    }
}

// ============================================================
// MODAL HELPERS
// ============================================================

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// ============================================================
// INIT
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    // Restore session
    const saved = localStorage.getItem('omUser');
    if (saved) {
        try {
            currentUser = JSON.parse(saved);
            if (currentUser.role === 'CUSTOMER') {
                showPage('customer-dashboard');
                return;
            } else if (currentUser.role === 'ADMIN') {
                showPage('admin-dashboard');
                return;
            }
        } catch (e) {
            localStorage.removeItem('omUser');
        }
    }

    // Nav link handlers
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showPage(link.getAttribute('data-page'));
        });
    });
});
