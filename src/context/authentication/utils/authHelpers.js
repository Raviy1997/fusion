// src/utils/authHelpers.js

import { apiRequest } from 'src/store/apiHelper'
import authConfig from 'src/configs/auth'
import settingsConfig from 'src/configs/settings'


export const fetchUserProfile = async (accessToken) => {
    try {
        const profile = await apiRequest({
            url: authConfig.meEndpoint,
            method: 'GET',
            token: accessToken
        })
        return {
            ...profile.data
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
        console.log(accessToken)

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
