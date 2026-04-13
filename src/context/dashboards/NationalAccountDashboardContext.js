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
    filteredSalesDistributor: {},
    filteredSalesDashboard: {},
    fetchNationalAccountDashboard: () => Promise.resolve(),
    fetchFilteredProductCategoryDashboard: () => Promise.resolve(),
    fetchFilteredViewSalesBy: () => Promise.resolve(),
    fetchFilteredDoctorTrendYoy: () => Promise.resolve(),
    fetchFilteredDoctorTrendMom: () => Promise.resolve(),
    fetchMyTopDoctors: () => Promise.resolve(),
    fetchFilteredMyDoctor: () => Promise.resolve(),
    fetchFilteredDoctorTopProducts: () => Promise.resolve(),
    fetchFilteredSalesDistrTrendYoy: () => Promise.resolve(),
    fetchFilteredSalesDistrTrendMom: () => Promise.resolve(),
    fetchFilteredSalesDashboard: () => Promise.resolve(),
    setLoading: () => Boolean
}

const NationalAccountDashboardContext = createContext(defaultProvider)

const NationalAccountDashboardProvider = ({ children }) => {
    const [nationalAccData, setNationalAccData] = useState(null)
    const [filterednationalAccData, setFilteredNationalAccData] = useState(null)
    const [viewSalesBy, setviewSalesBy] = useState(null)
    const [filteredDoctorTrend, setFilteredDoctorTrend] = useState(null)
    const [filteredMyTopDoctors, setFilteredMyTopDoctors] = useState(null)
    const [filteredMySalesTrendGraph, setFilteredMySalesTrendGraph] = useState(null)
    const [filteredDoctorTopProducts, setFilteredDoctorTopProducts] = useState(null)
    const [filteredSalesDistributor, setFilteredSalesDistributor] = useState(null)
    const [filteredSalesDashboard, setFilteredSalesDashboard] = useState(null)


    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchNationalAccountDashboard = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: dashboardsConfig.nationalAccountDashboard,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setNationalAccData(response.data)
                setFilteredMySalesTrendGraph(null)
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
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
        // setLoading(true)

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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // setFilteredDoctorTrend(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            // setLoading(false)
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
        // setLoading(true)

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


            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // setFilteredMySalesTrendGraph(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            // setLoading(false)
        }
    }


    const fetchFilteredDoctorTopProducts = async (myDoctorsArray = [], days = '0') => {
        // setLoading(true)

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


            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredDoctorTopProducts(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            // setLoading(false)
        }
    }


    const fetchFilteredSalesDistrTrendYoy = async (myDistArray = [], days = '30') => {
        // setLoading(true)

        const formData = new URLSearchParams()
        formData.append('dist_ids', myDistArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredSalesDistributorYoy,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSalesDistributor(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            // setLoading(false)
        }
    }


    const fetchFilteredSalesDistrTrendMom = async (myDistArray = [], days = '30') => {
        // setLoading(true)

        const formData = new URLSearchParams()
        formData.append('dist_ids', myDistArray)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredSalesDistributorMom,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSalesDistributor(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching filtered view sales by:', error)
        } finally {
            // setLoading(false)
        }
    }

    const fetchFilteredSalesDashboard = async (divisionIds, regionIds) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('division_id', divisionIds)
        formData.append('na_region_id', regionIds)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.nationalAccountDashboard,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSalesDistributor(null)
                setFilteredSalesDashboard(response.data)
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

    const values = {
        loading,
        nationalAccData,
        filterednationalAccData,
        viewSalesBy,
        filteredDoctorTrend,
        filteredMyTopDoctors,
        filteredMySalesTrendGraph,
        filteredDoctorTopProducts,
        filteredSalesDistributor,
        filteredSalesDashboard,
        fetchNationalAccountDashboard,
        fetchFilteredProductCategoryDashboard,
        fetchFilteredViewSalesBy,
        fetchFilteredDoctorTrendYoy,
        fetchFilteredDoctorTrendMom,
        fetchMyTopDoctors,
        fetchFilteredMyDoctor,
        fetchFilteredDoctorTopProducts,
        fetchFilteredSalesDistrTrendYoy,
        fetchFilteredSalesDistrTrendMom,
        fetchFilteredSalesDashboard,
        setLoading
    }

    return <NationalAccountDashboardContext.Provider value={values}>{children}</NationalAccountDashboardContext.Provider>
}

export { NationalAccountDashboardContext, NationalAccountDashboardProvider }
