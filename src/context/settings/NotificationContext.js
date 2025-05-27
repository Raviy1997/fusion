// ** React Imports
import { createContext, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';


// ** Defaults
const defaultProvider = {
    notification: null,
    loading: true,
    fetchNotification: () => { },
    saveNotification: () => Promise.resolve(),
    setLoading: () => Boolean
}

const NotificationContext = createContext(defaultProvider)

const NotificationProvider = ({ children }) => {
    const [notification, setNotification] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchNotification = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getNotification,
                method: 'GET',
                token
            })
            setNotification(response.data)
        } catch (error) {
            console.error('Error fetching Notification:', error)
        }
        setLoading(false)
    }

    const saveNotification = async data => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            Object.entries(data).forEach(([key, value]) => {
                formData.append(key, value)
            })

            const response = await apiRequest({
                url: settingsConfig.saveNotification,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            setNotification(response.data)
            toast.success(response.message)
            return response
        } catch (error) {
            console.error('Error saving Notification:', error)
            toast.error(error.response?.data?.message)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const values = {
        notification,
        loading,
        fetchNotification,
        saveNotification,
        setLoading
    }

    return <NotificationContext.Provider value={values}>{children}</NotificationContext.Provider>
}

export { NotificationContext, NotificationProvider }
