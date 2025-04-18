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
    featuredProducts: [],
    loading: true,
    fetchFeaturedProducts: () => { },
    saveFeaturedProducts: () => Promise.resolve(),
    setLoading: () => Boolean
}

const FeaturedProductsContext = createContext(defaultProvider)

const FeaturedProductsProvider = ({ children }) => {
    const [featuredProducts, setFeaturedProducts] = useState([])
    const [loading, setLoading] = useState(true)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchFeaturedProducts = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getFeaturedProducts,
                method: 'GET',
                token
            })
            setFeaturedProducts(response.data)
        } catch (error) {
            console.error('Error fetching featured products:', error)
        }
        setLoading(false)
    }

    const saveFeaturedProducts = async (data) => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.saveFeaturedProducts,
                method: 'POST',
                token,
                data: data,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            // setFeaturedProducts(response.data)
            toast.success(response.message)
            setLoading(false)

            return response
        } catch (error) {
            console.error('Error updating featured products:', error)
            setLoading(false)
            toast.error(error.response?.data?.message)
            throw error
        }
    }

    const values = {
        featuredProducts,
        loading,
        fetchFeaturedProducts,
        saveFeaturedProducts,
        setLoading
    }


    return <FeaturedProductsContext.Provider value={values}>{children}</FeaturedProductsContext.Provider>
}

export { FeaturedProductsContext, FeaturedProductsProvider }
