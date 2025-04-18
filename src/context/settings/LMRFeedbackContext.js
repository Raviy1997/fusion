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
    setLoading: () => Boolean
}

const LMRFeedbackContext = createContext(defaultProvider)

const LMRFeedbackProvider = ({ children }) => {
    const [feedback, setFeedback] = useState(null)
    const [loading, setLoading] = useState(true)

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



    const values = {
        feedback,
        loading,
        fetchFeedback,
        setLoading
    }

    return <LMRFeedbackContext.Provider value={values}>{children}</LMRFeedbackContext.Provider>
}

export { LMRFeedbackContext, LMRFeedbackProvider }
