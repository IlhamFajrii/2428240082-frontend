import axios from 'axios'

export const TOKEN_KEY = 'token'
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, timeout: 10000 })

// Setiap request membawa JWT dari localStorage.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token kedaluwarsa/tidak valid: bersihkan sesi lalu minta login ulang.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('user')
      window.dispatchEvent(new Event('auth:expired'))
    }
    return Promise.reject(err)
  },
)

export const errorMessage = (err) =>
  err.response?.data?.message || (err.request ? 'Server tidak bisa dihubungi. Pastikan API polis (Tugas 3) sudah berjalan.' : err.message)
