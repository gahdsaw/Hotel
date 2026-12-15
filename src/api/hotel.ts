const BASE_URL = 'http://10.74.10.10/api'
// const BASE_URL = 'http://server.vippo.ru/api'
const TOKEN_KEY = 'hotel_user_token'

export interface RoomCategory {
  id: number
  code: string
  name: string
  number_of_apartments: number
  guests: number
  square: number
  number_of_rooms: number
  description: string
  photo: string
  service_icons?: Array<{
    id: number
    name: string
    code: string
  }>
}

export interface CalculationDay {
  date: string
  room_category: string
  code: string
  value: number
  available_rooms: number
}

export interface GuestPayload {
  name: string
  surname: string
  patronymic?: string
  birthday: string
  gender: 'м' | 'ж'
  document_type_id: string
  document_number: string
}

export interface CreateBookingPayload {
  arr_date: string
  dep_date: string
  room_category_id: number
  email: string
  phone: string
  city: string
  guests: GuestPayload[]
}

export interface BookingListItem {
  id: number
  code: string
  status: string
  arr_date: string
  dep_date: string
  room_category: string
}

export interface ManagerUser {
  id: number
  name: string
  surname: string
  patronymic: string
  login: string
  photo_file: string
  status: string
}

export interface PriceItem {
  id: number
  code: string
  room_category: string
  value: number | string
  start_date: string
}

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
  window.dispatchEvent(new Event('auth-changed'))
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
  window.dispatchEvent(new Event('auth-changed'))
}

export function isAuthenticated(): boolean {
  return Boolean(getToken())
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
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
    const err = new Error(message) as Error & { status?: number }
    err.status = data?.error?.code || response.status
    throw err
  }

  return data as T
}

// Гость
export async function getCategories(): Promise<RoomCategory[]> {
  const res = await request<{ data: RoomCategory[] }>('/category')
  return res.data
}

export async function getCategory(id: number | string): Promise<RoomCategory> {
  const res = await request<{ data: RoomCategory }>(`/category/${id}`)
  return res.data
}

export async function calculateStay(params: {
  arr_date: string
  dep_date: string
  room_category_id: number
}): Promise<CalculationDay[]> {
  const res = await request<{ data: CalculationDay[] }>('/calculation', {
    method: 'POST',
    body: JSON.stringify(params),
  })
  return res.data
}

export async function createBooking(payload: CreateBookingPayload): Promise<any> {
  const res = await request<{ data?: any; code?: string }>('/booking', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return res.data ?? res
}

export async function getBooking(code: string): Promise<any> {
  const res = await request<{ data?: any }>(`/booking/${encodeURIComponent(code)}`)
  return res.data ?? res
}

// Аутентификация и выход
export async function login(loginValue: string, password: string): Promise<string> {
  const res = await request<{ data?: { user_token?: string }; user_token?: string }>('/login', {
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

export async function logout(): Promise<void> {
  try {
    if (getToken()) {
      await request('/logout', { method: 'GET' })
    }
  } finally {
    clearToken()
  }
}

// Менеджер
export async function getBookings(): Promise<BookingListItem[]> {
  const res = await request<{ data: BookingListItem[] }>('/booking')
  return res.data
}

export async function updateBookingStatus(
  id: number | string,
  bookingStatusId: string | number,
): Promise<any> {
  const res = await request<{ data?: any }>(`/booking/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ booking_status_id: String(bookingStatusId) }),
  })
  return res.data ?? res
}

// Администратор: менеджеры
export async function getUsers(): Promise<ManagerUser[]> {
  const res = await request<{ data: ManagerUser[] }>('/user')
  return res.data
}

export async function createUser(formData: FormData): Promise<any> {
  const res = await request<{ data?: any }>('/user', {
    method: 'POST',
    body: formData,
  })
  return res.data ?? res
}

export async function dismissUser(id: number | string): Promise<any> {
  const res = await request<{ data?: any }>(`/user/${id}/to-dismiss`, {
    method: 'GET',
  })
  return res.data ?? res
}

// Администратор: прайсы
export async function getPrices(): Promise<PriceItem[]> {
  const res = await request<{ data: PriceItem[] }>('/price')
  return res.data
}

export async function createPrice(payload: {
  room_category_id: string | number
  value: string | number
  start_date: string
}): Promise<any> {
  const res = await request<{ data?: any }>('/price', {
    method: 'POST',
    body: JSON.stringify({
      room_category_id: String(payload.room_category_id),
      value: String(payload.value),
      start_date: payload.start_date,
    }),
  })
  return res.data ?? res
}

export async function updatePrice(id: number | string, value: string | number): Promise<any> {
  const res = await request<{ data?: any }>(`/price/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ value: String(value) }),
  })
  return res.data ?? res
}
