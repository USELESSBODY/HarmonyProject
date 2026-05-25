import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('harmony_user')
  if (stored) {
    const user = JSON.parse(stored)
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('harmony_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
