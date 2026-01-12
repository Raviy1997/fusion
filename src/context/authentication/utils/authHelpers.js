// src/utils/authHelpers.js

import { apiRequest } from 'src/store/apiHelper'
import authConfig from 'src/configs/auth'
import settingsConfig from 'src/configs/settings'


export const fetchUserProfile = async (accessToken) => {
    try {
        const response = await apiRequest({
            url: authConfig.meEndpoint,
            method: 'GET',
            token: accessToken
        })

        if (response?.messageCode === 200 && response?.messageType === 'success') {
            return {
                ...response?.data
            }
        } else {
            toast.error(response?.message || 'Failed to fetch user profile')
            return response
        }
    } catch (error) {
        throw new Error('Failed to fetch user profile')
    }
}



export const loginAndFetchProfile = async (username, token) => {
    try {
        const payload = new URLSearchParams()
        payload.append('username', username)

        const loginResponse = await apiRequest({
            url: settingsConfig.loginAsUser,
            method: 'POST',
            data: payload,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            token,
        })

        const accessToken = loginResponse?.data?.accessToken || token

        if (accessToken) {
            const profileResponse = await apiRequest({
                url: authConfig.meEndpoint,
                method: 'GET',
                token: accessToken,
            })

            return {
                login: accessToken,
                profile: profileResponse?.data,
            }
        }
    } catch (error) {
        console.error('Error in loginAndFetchProfile:', error)
        throw error
    }
}
