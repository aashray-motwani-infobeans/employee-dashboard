import axios from 'axios'

const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 15000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    const message =
      error.response?.data?.message ||
      (error.request && !error.response ? 'Unable to reach the server. Please check your connection.' : error.message)

    return Promise.reject({ message, status: error.response?.status })
  },
)

export default api
