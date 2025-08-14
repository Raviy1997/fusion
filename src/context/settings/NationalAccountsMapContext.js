// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';

// ** Defaults
const defaultProvider = {
    loading: false,
    regions: [],
    saveMapRegions: () => Promise.resolve(),
    fetchSaveMapRegions: () => Promise.resolve(),
    setLoading: () => { }
}

const NationalAccountsMapContext = createContext(defaultProvider)

const NationalAccountsMapProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [regions, setRegions] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const saveMapRegions = async (regionData) => {
        setLoading(true)

        try {
            const form = new URLSearchParams()
            form.append('mapjsoninfo', JSON.stringify(regionData))

            const response = await apiRequest({
                url: settingsConfig.saveMapRegions,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: form.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Region data saved successfully')
                fetchSaveMapRegions()
            }
            else {
                toast.error(response.message || 'Failed to save region data')
            }
            return response
        } catch (error) {
            console.error('Error saving regions:', error)
            toast.error(error.message || 'Failed to save region data')
            throw error
        } finally {
            setLoading(false)
        }
    }



    const fetchSaveMapRegions = async () => {
        setLoading(true)

        try {

            const response = await apiRequest({
                url: settingsConfig.saveMapRegions,
                method: 'GET',
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setRegions(response?.data)
            } else {
                toast.error(response.message || 'Failed to save region data')
            }

            return response
        } catch (error) {
            console.error('Error saving regions:', error)
            toast.error(error.message || 'Failed to save region data')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        regions,
        saveMapRegions,
        fetchSaveMapRegions,
        setLoading
    }

    return <NationalAccountsMapContext.Provider value={values}>{children}</NationalAccountsMapContext.Provider>
}

export { NationalAccountsMapContext, NationalAccountsMapProvider }
