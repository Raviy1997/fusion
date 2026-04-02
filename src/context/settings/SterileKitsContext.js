import { createContext, useEffect, useState } from 'react'

import { useRouter } from 'next/router'

import { apiRequest } from 'src/store/apiHelper'

import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';


const defaultProvider = {
    sterileKit: null,
    loading: true,
    sterileKitsFile: null,
    updateSterileKitsFile: () => Promise.resolve(),
    fetchSterileKit: () => Promise.resolve(),
    setLoading: () => Boolean
}

const SterileKitsContext = createContext(defaultProvider)

const SterileKitsProvider = ({ children }) => {
    const [sterileKit, setSterileKit] = useState(null)
    const [sterileKitsFile, setSterileKitsFile] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null


    const updateSterileKitsFile = async data => {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('sterile_kit_rules_sheet', data.file)

            const response = await apiRequest({
                url: settingsConfig.getSterileKit,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSterileKit(response?.data)
                toast.success(response?.message)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error updating sterileKit:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchSterileKit = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getSterileKit,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSterileKitsFile(response.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching announcement:', error)
        } finally {
            setLoading(false)
        }
    }

    const values = {
        sterileKit,
        loading,
        sterileKitsFile,
        updateSterileKitsFile,
        fetchSterileKit,
        setLoading
    }

    return <SterileKitsContext.Provider value={values}>{children}</SterileKitsContext.Provider>
}

export { SterileKitsContext, SterileKitsProvider }
