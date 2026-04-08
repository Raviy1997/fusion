// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config
import { apiRequest } from 'src/store/apiHelper'

import dashboardsConfig from 'src/configs/dashboards'
import toast from 'react-hot-toast';
import { useDashboardLoading } from '../DashboardLoadingContext';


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
    filteredShippingEvaluation: {},
    filteredExpenseReport: {},
    filteredDashboard: {},
    filteredRegionalUser: {},
    setFilteredRegionalUsers: {},
    setFilteredDashboard: {},
    filteredDivisions: {},
    setFilteredDivisions: {},
    fetchDashboardAnalytics: () => Promise.resolve(),
    fetchFilteredProductCategoryDashboard: () => Promise.resolve(),
    fetchFilteredViewSalesBy: () => Promise.resolve(),
    fetchFilteredDoctorTrendYoy: () => Promise.resolve(),
    fetchFilteredDoctorTrendMom: () => Promise.resolve(),
    fetchMyTopDoctors: () => Promise.resolve(),
    fetchFilteredMyDoctor: () => Promise.resolve(),
    fetchFilteredDoctorTopProducts: () => Promise.resolve(),
    saveDashboardSetGoal: () => Promise.resolve(),
    fetchFilteredDashboardShippingEvaluation: () => Promise.resolve(),
    fetchFilteredDashboardExpenseReport: () => Promise.resolve(),
    fetchedUpdatedFilteredDashboard: () => Promise.resolve(),
    filteredRegionalUsers: () => Promise.resolve(),
    fetchFilteredDivisions: () => Promise.resolve(),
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
    const [filteredShippingEvaluation, setFilteredShippingEvaluation] = useState(null)
    const [filteredExpenseReport, setFilteredExpenseReport] = useState(null)
    const [filteredDashboard, setFilteredDashboard] = useState(null)
    const [filteredRegionalUser, setFilteredRegionalUsers] = useState(null)
    const [filteredDivisions, setFilteredDivisions] = useState(null)

    const { setDashboardLoading } = useDashboardLoading();

    const [loading, setLoading] = useState(false)

    const router = useRouter()
    let token = null
    let user = null

    if (typeof window !== 'undefined') {
        token = localStorage.getItem('accessToken')
        user = localStorage.getItem('userData')
            ? JSON.parse(localStorage.getItem('userData'))
            : null
    }
    const fetchDashboardAnalytics = async () => {
        setLoading(true)
        setDashboardLoading(true);

        try {
            const response = await apiRequest({
                url: `${dashboardsConfig.fetchDashboardAnalytics}`,
                method: 'GET',
                token,
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setNationalAccData(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching mydistributors:', error)
        } finally {
            setLoading(false)
            setDashboardLoading(false);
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

    const fetchFilteredDoctorTrendYoy = async (myDoctorsArray = [], days = '30', divisionIds, regionalUsersIds, distributorIds, salesPersonIds) => {
        // setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors_npis', myDoctorsArray)
        formData.append('days', days)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)
        formData.append('division_id', divisionIds)
        formData.append('regional_user_ids', regionalUsersIds)
        formData.append('location_group_ids', distributorIds)
        formData.append('salesperson_ids', salesPersonIds)


        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredDoctorsTrendingYoy,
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
            // setLoading(false)
        }
    }


    const fetchFilteredDoctorTrendMom = async (myDoctorsArray = [], days = '30', divisionIds, regionalUsersIds, distributorIds, salesPersonIds) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors_npis', myDoctorsArray)
        formData.append('days', days)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)
        formData.append('division_id', divisionIds)
        formData.append('regional_user_ids', regionalUsersIds)
        formData.append('location_group_ids', distributorIds)
        formData.append('salesperson_ids', salesPersonIds)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredDoctorsTrendingMom,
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



    const fetchMyTopDoctors = async (myDoctorsArray = [], days = 'Year-to-date', extraFilters = {}) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors_npis', myDoctorsArray)
        formData.append('days', days)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)

        if (extraFilters?.divisionIds) {
            formData.append('division_id', extraFilters.divisionIds)
        }
        if (extraFilters?.regionalIds) {
            formData.append('regional_user_ids', extraFilters.regionalIds)
        }
        if (extraFilters?.distributorIds) {
            formData.append('location_group_ids', extraFilters.distributorIds)
        }
        if (extraFilters?.salesPersonIds) {
            formData.append('salesperson_ids', extraFilters.salesPersonIds)
        }


        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardTopMyDoctors,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })


            if (response?.messageCode === 200 && response?.messageType === 'success') {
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

    const fetchFilteredMyDoctor = async (npi, productCategoryFamilies, extraFilters = {}) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors_npis', npi)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)
        formData.append('product_family', productCategoryFamilies)

        if (extraFilters?.divisionIds) {
            formData.append('division_id', extraFilters.divisionIds)
        }

        if (extraFilters?.regionalIds) {
            formData.append('regional_user_ids', extraFilters.regionalIds)
        }
        if (extraFilters?.distributorIds) {
            formData.append('location_group_ids', extraFilters.distributorIds)
        }
        if (extraFilters?.salesPersonIds) {
            formData.append('salesperson_ids', extraFilters.salesPersonIds)
        }

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredMyDoctorSalesTrend,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })


            if (response?.messageCode === 200 && response?.messageType === 'success') {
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


    const fetchFilteredDoctorTopProducts = async (myDoctorsArray = [], days = '0', extraFilters = {}) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('my_doctors_npis', myDoctorsArray)
        formData.append('days', days)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)


        if (extraFilters?.divisionIds) {
            formData.append('division_id', extraFilters.divisionIds)
        }
        if (extraFilters?.regionalIds) {
            formData.append('regional_user_ids', extraFilters.regionalIds)
        }
        if (extraFilters?.distributorIds) {
            formData.append('location_group_ids', extraFilters.distributorIds)
        }
        if (extraFilters?.salesPersonIds) {
            formData.append('salesperson_ids', extraFilters.salesPersonIds)
        }

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredDoctorTopProducts,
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.data?.message)
                // fetchDashboardAnalytics()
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

    const fetchFilteredDashboardShippingEvaluation = async (days = '0') => {
        // setLoading(true)

        const formData = new URLSearchParams()
        formData.append('days', days)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredShippingEvaluation,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredShippingEvaluation(response?.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching product category dashboard:', error)
        } finally {
            // setLoading(false)
        }
    }


    const fetchFilteredDashboardExpenseReport = async (regionalUsersArray = [], days = '0') => {
        // setLoading(true)

        const formData = new URLSearchParams()
        formData.append('days', days)
        formData.append('regional_user_ids', regionalUsersArray)
        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardFilteredExpenseReport,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredExpenseReport(response?.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching product category dashboard:', error)
        } finally {
            // setLoading(false)
        }
    }

    const fetchedUpdatedFilteredDashboard = async (regionalUsersArray,
        locationGroupArray,
        salespersonArray,
        lengthOfDistributorIds,
        lengthOfSalesPersonIds,
        divisionIds
    ) => {
        setLoading(true)

        const formData = new URLSearchParams()
        // if (regionalUsersArray) {
        formData.append('regional_users', regionalUsersArray)
        // }
        // if (locationGroupArray) {
        formData.append('location_group', locationGroupArray)
        // }
        // if (salespersonArray) {
        formData.append('salesperson', salespersonArray)
        // }

        // if (divisionIds) {
        formData.append('division_id', divisionIds)
        // }

        formData.append('dist_arr_len', lengthOfDistributorIds)
        formData.append('sp_arr_len', lengthOfSalesPersonIds)

        formData.append('fo_sysuser_id', user?.fishbowl_sys_id)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchDashboardAnalytics,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredDashboard(response?.data)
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

    const filteredRegionalUsers = async (regionalUser, divisionIdsToSend = '') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('selected_regional_user', regionalUser)
        formData.append('division_id', divisionIdsToSend)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredRegionalUser,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredRegionalUsers(response?.data)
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


    const fetchFilteredDivisions = async (divisionIds) => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('division_id', divisionIds)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.fetchFilteredDivision,
                method: 'POST',
                data: formData.toString(),
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Authorization: `Bearer ${token}`
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredDivisions(response?.data)
            } else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error(':', error)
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
        filteredShippingEvaluation,
        filteredExpenseReport,
        filteredDashboard,
        filteredRegionalUser,
        filteredDivisions,
        setFilteredRegionalUsers,
        setFilteredDashboard,
        setFilteredDivisions,
        fetchDashboardAnalytics,
        fetchFilteredProductCategoryDashboard,
        fetchFilteredViewSalesBy,
        fetchFilteredDoctorTrendYoy,
        fetchFilteredDoctorTrendMom,
        fetchMyTopDoctors,
        fetchFilteredMyDoctor,
        fetchFilteredDoctorTopProducts,
        saveDashboardSetGoal,
        fetchFilteredDashboardShippingEvaluation,
        fetchFilteredDashboardExpenseReport,
        fetchedUpdatedFilteredDashboard,
        filteredRegionalUsers,
        fetchFilteredDivisions,
        setLoading
    }

    return <DashboardAnalyticsContext.Provider value={values}>{children}</DashboardAnalyticsContext.Provider>
}

export { DashboardAnalyticsContext, DashboardAnalyticsProvider }
