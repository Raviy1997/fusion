// src/utils/authHelpers.js

import { apiRequest } from 'src/store/apiHelper'
import authConfig from 'src/configs/auth'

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
