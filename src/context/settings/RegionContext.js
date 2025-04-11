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
    fetchRegions: () => Promise.resolve(),
    addRegion: () => Promise.resolve(),
    deleteRegion: () => Promise.resolve(),
    setLoading: () => { }
}

const RegionContext = createContext(defaultProvider)

const RegionProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchRegions = async () => {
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

    const addRegion = async (payload) => {
        console.log(payload)
        // setLoading(true)
        // try {
        //     const response = await apiRequest({
        //         url: settingsConfig.addRegion,
        //         method: 'POST',
        //         token,
        //         data: payload
        //     })
        //     toast.success('Region added successfully')
        //     return response
        // } catch (error) {
        //     console.error('Error adding region:', error)
        //     toast.error('Failed to add region')
        // } finally {
        //     setLoading(false)
        // }
    }

    const deleteRegion = async (regionID) => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.updateRegion,
                method: 'DELETE',
                token,
                data: new URLSearchParams({ regionID })
            })
            toast.success('Region deleted successfully')
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error('Failed to delete region')
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        trayMinders,
        fetchRegions,
        addRegion,
        deleteRegion,
        setLoading
    }

    return <RegionContext.Provider value={values}>{children}</RegionContext.Provider>
}

export { RegionContext, RegionProvider }
