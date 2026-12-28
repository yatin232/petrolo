const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem('petrolo_token') || '';
}

function getHeaders(headers = {}) {
  const token = getToken();
  const baseHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    baseHeaders.Authorization = 'Bearer ' + token;
  }

  return baseHeaders;
}

async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: getHeaders(options.headers),
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = isJson && payload?.message ? payload.message : 'Request failed';
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export async function register(payload) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function registerUser(payload) {
  return register(payload);
}

export async function login(payload) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function sendOtp(payload) {
  return apiFetch('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyOtp(payload) {
  return apiFetch('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getMe() {
  return apiFetch('/auth/me');
}

export async function updateProfile(payload) {
  return apiFetch('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function getFuels() {
  return apiFetch('/fuels');
}

export async function createOrder(payload) {
  return apiFetch('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getOrders() {
  return apiFetch('/orders');
}

export async function getOrder(orderId) {
  return apiFetch(`/orders/${orderId}`);
}

export async function getTracking(orderId) {
  return apiFetch(`/orders/${orderId}/tracking`);
}

export async function cancelOrder(orderId) {
  return apiFetch(`/orders/${orderId}/cancel`, {
    method: 'PATCH',
  });
}

export async function getAddresses() {
  return apiFetch('/addresses');
}

export async function createAddress(payload) {
  return apiFetch('/addresses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAddress(addressId, payload) {
  return apiFetch(`/addresses/${addressId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAddress(addressId) {
  return apiFetch(`/addresses/${addressId}`, {
    method: 'DELETE',
  });
}

export async function getAdminDashboard() {
  return apiFetch('/admin/dashboard');
}

export async function getAdminOrders() {
  return apiFetch('/admin/orders');
}

export async function getAdminCustomers() {
  return apiFetch('/admin/customers');
}

export async function getAdminPartners() {
  return apiFetch('/admin/partners');
}

export async function assignPartner(orderId, payload) {
  return apiFetch(`/admin/orders/${orderId}/assign`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminOrderStatus(orderId, payload) {
  return apiFetch(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function getPartnerProfile() {
  return apiFetch('/partners/me');
}

export async function getPartnerOrders() {
  return apiFetch('/partners/orders');
}

export async function getAvailablePartnerOrders() {
  return apiFetch('/partners/orders/available');
}

export async function claimPartnerOrder(orderId) {
  return apiFetch(`/orders/${orderId}/claim`, {
    method: 'PATCH',
  });
}

export async function createPayment(payload) {
  return apiFetch('/payments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getPayment(orderId) {
  return apiFetch(`/payments/${orderId}`);
}

export async function updatePartnerAvailability(payload) {
  return apiFetch('/partners/availability', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function updatePartnerLocation(payload) {
  return apiFetch('/partners/location', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function updatePartnerOrderStatus(orderId, payload) {
  return apiFetch(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
