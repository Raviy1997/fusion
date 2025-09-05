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
    capCodes: null,
    loading: true,
    updateCapCodes: () => Promise.resolve(),
    setLoading: () => Boolean
}

const CapCodesContext = createContext(defaultProvider)

const CapCodesProvider = ({ children }) => {
    const [capCodes, setCapCodes] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null


    const updateCapCodes = async data => {
        console.log('Updating CapCodes with data:', data.file)
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('file_cap_codes', data.file)

            const response = await apiRequest({
                url: settingsConfig.updateCapCodes,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setCapCodes(response.data)
                toast.success(response.message)
            } else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error updating CapCodes:', error)
            console.error('Error fetching announcement:', error)
        } finally {
            setLoading(false)
        }
    }


    const values = {
        capCodes,
        loading,
        updateCapCodes,
        setLoading
    }

    return <CapCodesContext.Provider value={values}>{children}</CapCodesContext.Provider>
}

export { CapCodesContext, CapCodesProvider }
