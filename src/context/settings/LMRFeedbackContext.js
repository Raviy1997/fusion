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
    feedback: null,
    loading: true,
    fetchFeedback: () => { },
    deleteLMRFeedback: () => Promise.resolve(),
    exportLMRFeedbackCsv: () => Promise.resolve(),
    setLoading: () => Boolean
}

const LMRFeedbackContext = createContext(defaultProvider)

const LMRFeedbackProvider = ({ children }) => {
    const [feedback, setFeedback] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchFeedback = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getLmrFeedback,
                method: 'GET',
                token
            })
            setFeedback(response.data)
        } catch (error) {
            console.error('Error fetching announcement:', error)
        }
        setLoading(false)
    }

    const deleteLMRFeedback = async (feedbackID) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('lmr-feedback-id', feedbackID);


        try {
            const response = await apiRequest({
                url: settingsConfig.deleteLMRFeedback,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            toast.success(response?.message)
            fetchFeedback()
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const exportLMRFeedbackCsv = async () => {
        setLoading(true)


        try {
            const response = await apiRequest({
                url: settingsConfig.exportLMRFeedback,
                method: 'GET',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
            }
            return response
        } catch (error) {
            console.error('Error deleting region:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const values = {
        feedback,
        loading,
        fetchFeedback,
        deleteLMRFeedback,
        exportLMRFeedbackCsv,
        setLoading
    }

    return <LMRFeedbackContext.Provider value={values}>{children}</LMRFeedbackContext.Provider>
}

export { LMRFeedbackContext, LMRFeedbackProvider }
