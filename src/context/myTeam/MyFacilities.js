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
    myFacilities: [],
    loading: true,
    fetchMyFacilities: () => { },
    setLoading: () => Boolean
}

const MyFacilitiesContext = createContext(defaultProvider)

const MyFacilitiesProvider = ({ children }) => {
    const [myFacilities, setmyFacilities] = useState(null)
    const [loading, setLoading] = useState(true)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchMyFacilities = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getMyFacilities,
                method: 'GET',
                token
            })
            setmyFacilities(response.data)
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        }
        setLoading(false)
    }



    const values = {
        myFacilities,
        loading,
        fetchMyFacilities,
        setLoading
    }

    return <MyFacilitiesContext.Provider value={values}>{children}</MyFacilitiesContext.Provider>
}

export { MyFacilitiesContext, MyFacilitiesProvider }
