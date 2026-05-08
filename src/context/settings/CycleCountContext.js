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
    frozenDistributors: null,
    loading: false,
    saving: false,
    fetchFrozenDistributors: () => Promise.resolve(),
    saveFrozenDistributors: () => Promise.resolve(),
    setLoading: () => Boolean,
    setSaving: () => Boolean
}

const CycleCountContext = createContext(defaultProvider)

const CycleCountProvider = ({ children }) => {
    const [frozenDistributors, setFrozenDistributors] = useState(null)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchFrozenDistributors = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFrozenDistributors,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFrozenDistributors(response.data)
            } else { }
            return response

        } catch (error) {
            console.error('Error fetching frozenDistributors:', error)
        } finally {
            setLoading(false)
        }
    }


    const saveFrozenDistributors = async (data) => {
        setSaving(true)
        try {
            const formData = new FormData()
            formData.append('distributor_ids', data)

            const response = await apiRequest({
                url: settingsConfig.getFrozenDistributors,
                method: 'POST',
                token,
                data: formData
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message)
                fetchFrozenDistributors()
            } else {
                toast.error(response.message || 'Failed to save frozen distributors')
            }
            return response

        } catch (error) {
            console.error('Error saving frozen distributors:', error)
            toast.error('An error occurred while saving frozen distributors')
        }
        finally {
            setSaving(false)
        }
    }

    const values = {
        frozenDistributors,
        loading,
        saving,
        fetchFrozenDistributors,
        saveFrozenDistributors,
        setLoading,
        setSaving
    }

    return <CycleCountContext.Provider value={values}>{children}</CycleCountContext.Provider>
}

export { CycleCountContext, CycleCountProvider }
