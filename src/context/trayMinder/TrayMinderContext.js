// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    trayMinders: [],
    filterdTrayMinders: [],
    fetchTrayMinders: () => Promise.resolve(),
    fetchTrayMindersWithLocation: () => Promise.resolve(),
    clearFilteredTrayMinders: () => { },
    setLoading: () => { }
}

const TrayMinderContext = createContext(defaultProvider)

const TrayMinderProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])
    const [filterdTrayMinders, setFilteredTrayMinders] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchTrayMinders = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.trayMinderList,
                method: 'GET',
                token
            })

            setTrayMinders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch tray minders')
        } finally {
            setLoading(false)
        }
    }


    const fetchTrayMindersWithLocation = async (locationId, locationName) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.trayMinderList,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: new URLSearchParams({
                    lg_id: locationId,
                    lg_name: locationName
                }).toString()
            })

            setFilteredTrayMinders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const clearFilteredTrayMinders = () => {
        setFilteredTrayMinders([]);
    }


    const values = {
        loading,
        trayMinders,
        filterdTrayMinders,
        fetchTrayMinders,
        fetchTrayMindersWithLocation,
        clearFilteredTrayMinders,
        setLoading
    }

    return <TrayMinderContext.Provider value={values}>{children}</TrayMinderContext.Provider>
}

export { TrayMinderContext, TrayMinderProvider }
