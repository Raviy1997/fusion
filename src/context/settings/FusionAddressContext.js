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
    fusionAddress: null,
    loading: true,
    fetchFusionAddress: () => { },
    saveFusionAddress: () => Promise.resolve(),
    setLoading: () => Boolean
}

const FusionAddressContext = createContext(defaultProvider)

const FusionAddressProvider = ({ children }) => {
    const [fusionAddress, setFusionAddress] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchFusionAddress = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFusionAddress,
                method: 'GET',
                token
            })
            setFusionAddress(response.data)
        } catch (error) {
            console.error('Error fetching Fusion Address:', error)
        }
        setLoading(false)
    }

    const saveFusionAddress = async data => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            Object.entries(data).forEach(([key, value]) => {
                formData.append(key, value)
            })

            const response = await apiRequest({
                url: settingsConfig.saveFusionAddress,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            setFusionAddress(response.data)
            toast.success(response.message)
            return response
        } catch (error) {
            console.error('Error updating Fusion Address:', error)
            setLoading(false)
            toast.error(error.response?.data?.message)
            throw error
        }
    }

    const values = {
        fusionAddress,
        loading,
        fetchFusionAddress,
        saveFusionAddress,
        setLoading
    }

    return <FusionAddressContext.Provider value={values}>{children}</FusionAddressContext.Provider>
}

export { FusionAddressContext, FusionAddressProvider }
