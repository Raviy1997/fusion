// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config
import { apiRequest } from 'src/store/apiHelper'

import dashboardsConfig from 'src/configs/dashboards'
import toast from 'react-hot-toast';


// ** Defaults
const defaultProvider = {
    loading: true,
    nationalAccData: {},
    filterednationalAccData: {},
    viewSalesBy: {},
    filteredDoctorTrend: {},
    filteredMyTopDoctors: {},
    filteredMySalesTrendGraph: {},
    filteredDoctorTopProducts: {},
    fetchDashboardAnalytics: () => Promise.resolve(),
    fetchFilteredProductCategoryDashboard: () => Promise.resolve(),
    fetchFilteredViewSalesBy: () => Promise.resolve(),
    fetchFilteredDoctorTrendYoy: () => Promise.resolve(),
    fetchFilteredDoctorTrendMom: () => Promise.resolve(),
    fetchMyTopDoctors: () => Promise.resolve(),
    fetchFilteredMyDoctor: () => Promise.resolve(),
    fetchFilteredDoctorTopProducts: () => Promise.resolve(),
    saveDashboardSetGoal: () => Promise.resolve(),
    setLoading: () => Boolean
}

const DashboardAnalyticsContext = createContext(defaultProvider)

const DashboardAnalyticsProvider = ({ children }) => {
    const [nationalAccData, setNationalAccData] = useState(null)
    const [filterednationalAccData, setFilteredNationalAccData] = useState(null)
    const [viewSalesBy, setviewSalesBy] = useState(null)
    const [filteredDoctorTrend, setFilteredDoctorTrend] = useState(null)
    const [filteredMyTopDoctors, setFilteredMyTopDoctors] = useState(null)
    const [filteredMySalesTrendGraph, setFilteredMySalesTrendGraph] = useState(null)
    const [filteredDoctorTopProducts, setFilteredDoctorTopProducts] = useState(null)


    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchDashboardAnalytics = async () => {
        const user = localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')) : null;
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${dashboardsConfig.fetchDashboardAnalytics}?fo_sysuser_id=${encodeURIComponent(user?.fishbowl_sys_id)}`,
                method: 'GET',
                token,
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                setNationalAccData(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching mydistributors:', error)
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredProductCategoryDashboard = async (productCategoriesArray = []) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('product_categories', productCategoriesArray)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.productCategoryDashboard,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                setviewSalesBy(null)
                setFilteredNationalAccData(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching product category dashboard:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredViewSalesBy = async (productCategoriesArray = [], viewSalesBy = 'Doctors') => {
        setLoading(true)


        const formData = new URLSearchParams()
        formData.append('product_categories', productCategoriesArray)
        formData.append('view-sales-by', viewSalesBy)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchViewSalesBy,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                setviewSalesBy(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredDoctorTrendYoy = async (myDoctorsArray = [], days = '30') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors', myDoctorsArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredDoctorsTrendingYoy,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                setFilteredDoctorTrend(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredDoctorTrendMom = async (myDoctorsArray = [], days = '30') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors', myDoctorsArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredDoctorsTrendingMom,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                setFilteredDoctorTrend(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }



    const fetchMyTopDoctors = async (myDoctorsArray = [], days = 'Year-to-date') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors', myDoctorsArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchTopMyDoctors,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })


            if (response.messageCode === 200 && response.messageType === 'succcess') {
                setFilteredMyTopDoctors(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredMyDoctor = async (npi) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('doctor', npi)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredMyDoctorSalesTrend,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })


            if (response.messageCode === 200 && response.messageType === 'success') {
                setFilteredMySalesTrendGraph(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredDoctorTopProducts = async (myDoctorsArray = [], days = '0') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('doctor', myDoctorsArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredDoctorTopProducts,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })


            if (response.messageCode === 200 && response.messageType === 'success') {
                setFilteredDoctorTopProducts(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            setLoading(false)
        }
    }

    const saveDashboardSetGoal = async (data) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('target', data)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.saveDashboardSetGoal,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                toast.success(response?.data?.message)
                fetchDashboardAnalytics()
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching product category dashboard:', error)
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        nationalAccData,
        filterednationalAccData,
        viewSalesBy,
        filteredDoctorTrend,
        filteredMyTopDoctors,
        filteredMySalesTrendGraph,
        filteredDoctorTopProducts,
        fetchDashboardAnalytics,
        fetchFilteredProductCategoryDashboard,
        fetchFilteredViewSalesBy,
        fetchFilteredDoctorTrendYoy,
        fetchFilteredDoctorTrendMom,
        fetchMyTopDoctors,
        fetchFilteredMyDoctor,
        fetchFilteredDoctorTopProducts,
        saveDashboardSetGoal,
        setLoading
    }

    return <DashboardAnalyticsContext.Provider value={values}>{children}</DashboardAnalyticsContext.Provider>
}

export { DashboardAnalyticsContext, DashboardAnalyticsProvider }
