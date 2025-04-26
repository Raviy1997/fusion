// src/store/apiClient.js
import axios from 'axios'

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true
    // timeout: 10000
})

apiClient.interceptors.request.use(
    config => {
        if (!config.headers['Authorization']) {
            const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`
            }
        }
        return config
    },
    error => Promise.reject(error)
)

export default apiClient
