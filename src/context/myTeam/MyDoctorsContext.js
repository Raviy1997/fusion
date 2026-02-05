// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'
import settingsConfig from 'src/configs/settings'
import dashboardsConfig from 'src/configs/dashboards'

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
    myDoctors: [],
    filteredSales: null,
    filteredTopProducts: null,
    setMyDoctors: () => Boolean,
    fetchMyDoctors: () => Promise.resolve(),
    fetchFilteredMyDoctorsWithSalesTrends: () => Promise.resolve(),
    fetchFilteredDoctorDetails: () => Promise.resolve(),
    createNotes: () => Promise.resolve(),
    fetchFilteredSales: () => Promise.resolve(),
}

const MyDoctorsContext = createContext(defaultProvider)

const MyDoctorsProvider = ({ children }) => {
    // ** States
    const [loading, setLoading] = useState(false)
    const [myDoctors, setMyDoctors] = useState([])
    const [filteredSales, setFilteredSales] = useState(null)
    const [filteredTopProducts, setFilteredTopProducts] = useState(null)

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

    const fetchFilteredMyDoctorsWithSalesTrends = async (salesTrend) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('sales_tends', salesTrend || '')

            const response = await apiRequest({
                url: settingsConfig.getMyDoctors,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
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

    const fetchFilteredDoctorDetails = async (npi) => {
        setLoading(true)
        try {

            const response = await apiRequest({
                url: `${settingsConfig.getMyDoctors}${npi}/`,
                method: 'GET',
                token,
            })

            return response
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch saved orders')
        } finally {
            setLoading(false)
        }
    }


    const createNotes = async (npi, menuID, notes) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('npi', npi || '')
            formData.append('menuID', menuID || '')
            formData.append('notes', notes || '')

            const response = await apiRequest({
                url: settingsConfig.saveDoctorNotes,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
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

    const fetchFilteredSales = async ({
        npi,
        widgetName,
        productCategoryFamilies = '',
        days = ''
    }) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('widget_name', widgetName || '');

            if (widgetName === 'Sales-Trend-Graph') {
                formData.append('product_family', productCategoryFamilies);
            }

            if (widgetName === 'Top Product Usage') {
                formData.append('days', days);
            }


            const response = await apiRequest({
                url: `${settingsConfig.getMyDoctors}${npi}/`,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                if (response?.data?.widget_name === 'Sales-Trend-Graph') {
                    setFilteredSales(response?.data || null)
                } else {
                    setFilteredTopProducts(response?.data || null)
                }
            } else {
                setFilteredSales(null)
                setFilteredTopProducts(null)
            }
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
        filteredSales,
        filteredTopProducts,
        setMyDoctors,
        fetchMyDoctors,
        fetchFilteredMyDoctorsWithSalesTrends,
        fetchFilteredDoctorDetails,
        createNotes,
        fetchFilteredSales,
        setLoading,
    }

    return <MyDoctorsContext.Provider value={values}>{children}</MyDoctorsContext.Provider>
}

export { MyDoctorsContext, MyDoctorsProvider }
