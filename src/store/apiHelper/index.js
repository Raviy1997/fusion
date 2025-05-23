
import apiClient from './apiClient'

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
        throw err
    }
}