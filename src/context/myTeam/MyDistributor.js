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
    myDistributors: [],
    loading: true,
    fetchMyDistributors: () => Promise.resolve(),
    setLoading: () => Boolean
}

const MyDistributorContext = createContext(defaultProvider)

const MyDistributorProvider = ({ children }) => {
    const [myDistributors, setMydistributors] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchMyDistributors = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getMyDistributors,
                method: 'GET',
                token
            })
            setMydistributors(response.data)
            return response
        } catch (error) {
            console.error('Error fetching mydistributors:', error)
        } finally {
            setLoading(false)
        }
    }


    const values = {
        myDistributors,
        loading,
        fetchMyDistributors,
        setLoading
    }

    return <MyDistributorContext.Provider value={values}>{children}</MyDistributorContext.Provider>
}

export { MyDistributorContext, MyDistributorProvider }
