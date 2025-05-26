// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config
import { apiRequest } from 'src/store/apiHelper'

import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';


// ** Defaults
const defaultProvider = {
    announcement: null,
    loading: true,
    fetchAnnouncement: () => { },
    updateAnnouncement: () => Promise.resolve(),
    setLoading: () => Boolean
}

const AnnouncementContext = createContext(defaultProvider)

const AnnouncementProvider = ({ children }) => {
    const [announcement, setAnnouncement] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchAnnouncement = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getAnnouncement,
                method: 'GET',
                token
            })
            setAnnouncement(response.data)
        } catch (error) {
            console.error('Error fetching announcement:', error)
        }
        setLoading(false)
    }

    const updateAnnouncement = async data => {
        try {
            const formData = new URLSearchParams()
            Object.entries(data).forEach(([key, value]) => {
                formData.append(key, value)
            })

            const response = await apiRequest({
                url: settingsConfig.updateAnnouncement,
                method: 'PUT',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            setAnnouncement(response.data)
            toast.success(response.message)
            return response
        } catch (error) {
            console.error('Error updating announcement:', error)
            toast.error(error.response?.data?.message)

            throw error
        }
    }


    const values = {
        announcement,
        loading,
        fetchAnnouncement,
        updateAnnouncement,
        setLoading
    }

    return <AnnouncementContext.Provider value={values}>{children}</AnnouncementContext.Provider>
}

export { AnnouncementContext, AnnouncementProvider }
