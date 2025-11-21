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
    productCategoryDashboards: {},
    filteredProductCategoryDashboards: {},
    viewSalesBy: {},
    filteredDoctorTrend: {},
    fetchProductCategoryDashboard: () => Promise.resolve(),
    fetchFilteredProductCategoryDashboard: () => Promise.resolve(),
    fetchFilteredViewSalesBy: () => Promise.resolve(),
    fetchFilteredDoctorTrend: () => Promise.resolve(),
    setLoading: () => Boolean
}

const ProductCategoryDashboardContext = createContext(defaultProvider)

const ProductCategoryDashboardProvider = ({ children }) => {
    const [productCategoryDashboards, setProductCategoryDashboards] = useState(null)
    const [filteredProductCategoryDashboards, setFilteredProductCategoryDashboards] = useState(null)
    const [viewSalesBy, setviewSalesBy] = useState(null)
    const [filteredDoctorTrend, setFilteredDoctorTrend] = useState(null)
    const [loading, setLoading] = useState(false)
    const { setDashboardLoading } = useDashboardLoading();

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchProductCategoryDashboard = async () => {
        setLoading(true)
        setDashboardLoading(true);

        try {
            const response = await apiRequest({
                url: dashboardsConfig.productCategoryDashboard,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductCategoryDashboards(response.data)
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
                setFilteredProductCategoryDashboards(response.data)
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

    const fetchFilteredDoctorTrend = async (productCategoriesArray = [], trend_type = 'yoy_down', days = '30') => {
        setLoading(true)

        const formData = new URLSearchParams()
        formData.append('product_categories', productCategoriesArray)
        formData.append('trend_type', trend_type)
        formData.append('days', days)

        try {
            const response = await apiRequest({
                url: dashboardsConfig.filteredDoctorTrend,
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

    const values = {
        loading,
        productCategoryDashboards,
        filteredProductCategoryDashboards,
        viewSalesBy,
        filteredDoctorTrend,
        fetchProductCategoryDashboard,
        fetchFilteredProductCategoryDashboard,
        fetchFilteredViewSalesBy,
        fetchFilteredDoctorTrend,
        setLoading
    }

    return <ProductCategoryDashboardContext.Provider value={values}>{children}</ProductCategoryDashboardContext.Provider>
}

export { ProductCategoryDashboardContext, ProductCategoryDashboardProvider }
