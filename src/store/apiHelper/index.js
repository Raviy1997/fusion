
import apiClient from './apiClient'
import toast from 'react-hot-toast'
import Router from 'next/router'


export const apiRequest = async ({
    url,
    method = 'GET',
    data = null,
    token = null,
    headers = {},
    params = null
}) => {

    try {
        const isFormData = data instanceof FormData

        const config = {
            url,
            method,
            data,
            headers: {
                ...(isFormData
                    ? {}
                    : headers['Content-Type']
                        ? {}
                        : { 'Content-Type': 'application/json' }),
                ...headers
            },
            params
        }

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`
        }

        const response = await apiClient(config)
        return response.data

    } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return null

        if (err.response) {
            const status = err.response.status

            if (status === 500) {
                toast.error('Internal Server Error. Please try again later.')

                // Router.push('/500')
            } else if (status === 401) {
                toast.error('Unauthorized, please login again.')
                localStorage.clear()
                Router.replace('/login')
                window.location.reload()
            } else if (status === 404) {
                toast.error('Resource not found.')
            } else {
                toast.error(err.response?.data?.message || 'Something went wrong.')
            }
        } else {
            toast.error('Network error. Please check your connection.')
        }

        return null
    }
}