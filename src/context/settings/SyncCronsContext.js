// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    syncCrons: {},
    fetchSyncCrons: () => Promise.resolve(),
    triggerSyncCrons: () => Promise.resolve(),
    resetSyncCrons: () => Promise.resolve(),
    setLoading: () => { }
}

const SyncCronsContext = createContext(defaultProvider)

const SyncCronsProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [syncCrons, setSyncCrons] = useState(false)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchSyncCrons = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getSyncCrons,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSyncCrons(response?.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching Sync Crons data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch Sync Crons data')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const triggerSyncCrons = async (groupID, useremail, userFullName) => {
        setLoading(true)

        try {
            const body = new URLSearchParams()
            body.append('group_id', groupID)
            body.append('user_email', useremail)
            body.append('user_full_name', userFullName)

            const response = await apiRequest({
                url: settingsConfig.getSyncCrons,
                method: 'POST',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchSyncCrons()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching Sync Crons data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch Sync Crons data')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const resetSyncCrons = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.resetSyncCrons,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchSyncCrons()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching Sync Crons data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch Sync Crons data')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        syncCrons,
        fetchSyncCrons,
        triggerSyncCrons,
        resetSyncCrons,
        setLoading
    }

    return <SyncCronsContext.Provider value={values}>{children}</SyncCronsContext.Provider>
}

export { SyncCronsContext, SyncCronsProvider }
