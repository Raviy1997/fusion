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
    locationGroups: null,
    loading: true,
    fetchLocationGroups: () => Promise.resolve(),
    saveLocationGroup: () => Promise.resolve(),
    setLoading: () => Boolean
}

const DistributorsContext = createContext(defaultProvider)

const DistributorsProvider = ({ children }) => {
    const [locationGroups, setLocationGroups] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null


    const fetchLocationGroups = async () => {
        setLoading(true)
        try {

            const response = await apiRequest({
                url: settingsConfig.getLocationGroups,
                method: 'GET',
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setLocationGroups(response.data)
                // toast.success(response.message)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message)
            console.error('Error fetching :', error)
        } finally {
            setLoading(false)
        }
    }


    const saveLocationGroup = async (locationGroupName) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('location_group_name', locationGroupName)

            const response = await apiRequest({
                url: settingsConfig.getLocationGroups,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }

            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.data.message)
                fetchLocationGroups()
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message)
            console.error('Error fetching :', error)
        } finally {
            setLoading(false)
        }
    }


    const values = {
        locationGroups,
        loading,
        fetchLocationGroups,
        saveLocationGroup,
        setLoading
    }

    return <DistributorsContext.Provider value={values}>{children}</DistributorsContext.Provider>
}

export { DistributorsContext, DistributorsProvider }
