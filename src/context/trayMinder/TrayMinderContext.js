// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'
import { cookies } from "next/headers";

// ** Defaults
const defaultProvider = {
    loading: false,
    trayMinders: [],
    fetchTrayMinders: () => Promise.resolve(),
    setLoading: () => { }
}

const TrayMinderContext = createContext(defaultProvider)

const TrayMinderProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])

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
            toast.error('Failed to fetch tray minders')
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        trayMinders,
        fetchTrayMinders,
        setLoading
    }

    return <TrayMinderContext.Provider value={values}>{children}</TrayMinderContext.Provider>
}

export { TrayMinderContext, TrayMinderProvider }
