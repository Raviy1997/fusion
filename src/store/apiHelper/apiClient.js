// src/store/apiClient.js
import axios from 'axios'

let currentController = typeof AbortController !== 'undefined' ? new AbortController() : null

export const cancelAllRequests = () => {
    currentController?.abort()
    currentController = typeof AbortController !== 'undefined' ? new AbortController() : null
}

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

        if (currentController && !config.signal) {
            config.signal = currentController.signal
        }

        return config
    },
    error => Promise.reject(error)
)

export default apiClient
