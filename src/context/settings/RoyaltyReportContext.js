// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';

// ** Defaults
const defaultProvider = {
    loading: false,
    uploadRoyaltyReport: () => Promise.resolve(),
    setLoading: () => { }
}

const RoyaltyReportContext = createContext(defaultProvider)

const RoyaltyReportProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const uploadRoyaltyReport = async file => {
        setLoading(true)

        try {
            const form = new FormData()
            form.append('file_royaty_report', file.file)

            const response = await apiRequest({
                url: settingsConfig.royaltyReport,
                method: 'POST',
                token,
                data: form
            })

            toast.success(response.message || 'Royalty report uploaded successfully')
            return response
        } catch (error) {
            console.error('Error uploading royalty report:', error)
            toast.error(error.message || 'Failed to upload royalty report')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        uploadRoyaltyReport,
        setLoading
    }

    return <RoyaltyReportContext.Provider value={values}>{children}</RoyaltyReportContext.Provider>
}

export { RoyaltyReportContext, RoyaltyReportProvider }
