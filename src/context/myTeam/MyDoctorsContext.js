// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'
import settingsConfig from 'src/configs/settings'

// ** Axios
import axios from 'axios'

// ** Config
import authConfig from 'src/configs/auth'
import { apiRequest } from 'src/store/apiHelper'
import toast from 'react-hot-toast';

// ** Defaults
const defaultProvider = {
    loading: true,
    setLoading: () => Boolean,
    fetchMyDoctors: () => Promise.resolve(),
}
const MyDoctorsContext = createContext(defaultProvider)

const MyDoctorsProvider = ({ children }) => {
    // ** States
    const [loading, setLoading] = useState(false)
    const [myDoctors, setMyDoctors] = useState([])

    // ** Hooks
    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null


    const fetchMyDoctors = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getMyDoctors,
                method: 'GET',
                token
            })

            setMyDoctors(response?.data || [])
            return response
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch saved orders')
        } finally {
            setLoading(false)
        }
    }



    const values = {
        loading,
        myDoctors,
        fetchMyDoctors,
        setLoading,
    }

    return <MyDoctorsContext.Provider value={values}>{children}</MyDoctorsContext.Provider>
}

export { MyDoctorsContext, MyDoctorsProvider }
