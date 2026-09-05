import axios from 'axios'

export const api = axios.create({
  baseURL: '/smartpump/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

api.interceptors.request.use((configuration) => {
  const token = localStorage.getItem(
    'smartpump-token',
  )

  if (token) {
    configuration.headers.Authorization =
      `Bearer ${token}`
  }

  return configuration
})