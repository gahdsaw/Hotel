// const BASE_URL = 'http://server.vippo.ru/api'
const BASE_URL = 'http://10.74.10.10/api'
const TOKEN_KEY = 'hotel_user_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
  window.dispatchEvent(new Event('auth-changed'))
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  window.dispatchEvent(new Event('auth-changed'))
}

export function isAuthenticated() {
  return Boolean(getToken())
}

async function request(path, options = {}) {
  const token = getToken()
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData

  const headers = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || (data && data.error)) {
    const validationErrors = data?.error?.errors || data?.errors
    const details = validationErrors
      ? Object.values(validationErrors).flat().join(', ')
      : ''
    const message =
      details ||
      data?.error?.message ||
      data?.message ||
      `Ошибка сервера (${response.status})`
    const err = new Error(message)
    err.status = data?.error?.code || response.status
    throw err
  }

  return data
}

// Гость
export async function getCategories() {
  const res = await request('/category')
  return res.data
}

export async function getCategory(id) {
  const res = await request(`/category/${id}`)
  return res.data
}

export async function calculateStay(params) {
  const res = await request('/calculation', {
    method: 'POST',
    body: JSON.stringify(params),
  })
  return res.data
}

export async function createBooking(payload) {
  const res = await request('/booking', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.data ?? res
}

export async function getBooking(code) {
  const res = await request(`/booking/${encodeURIComponent(code)}`)
  return res.data ?? res
}

// Аутентификация и выход
export async function login(loginValue, password) {
  const res = await request('/login', {
    method: 'POST',
    body: JSON.stringify({ login: loginValue, password }),
  })
  const token = res.data?.user_token || res.user_token || ''
  if (!token) {
    throw new Error('Токен авторизации не получен')
  }
  setToken(token)
  return token
}

export async function logout() {
  try {
    if (getToken()) {
      await request('/logout', { method: 'GET' })
    }
  } finally {
    clearToken()
  }
}

// Менеджер
export async function getBookings() {
  const res = await request('/booking')
  return res.data
}

export async function updateBookingStatus(id, bookingStatusId) {
  const res = await request(`/booking/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ booking_status_id: String(bookingStatusId) }),
  })
  return res.data ?? res
}

// Администратор: менеджеры
export async function getUsers() {
  const res = await request('/user')
  return res.data
}

export async function createUser(formData) {
  const res = await request('/user', {
    method: 'POST',
    body: formData,
  })
  return res.data ?? res
}

export async function dismissUser(id) {
  const res = await request(`/user/${id}/to-dismiss`, {
    method: 'GET',
  })
  return res.data ?? res
}

// Администратор: прайсы
export async function getPrices() {
  const res = await request('/price')
  return res.data
}

export async function createPrice(payload) {
  const res = await request('/price', {
    method: 'POST',
    body: JSON.stringify({
      room_category_id: String(payload.room_category_id),
      value: String(payload.value),
      start_date: payload.start_date,
    }),
  })
  return res.data ?? res
}

export async function updatePrice(id, value) {
  const res = await request(`/price/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ value: String(value) }),
  })
  return res.data ?? res
}
