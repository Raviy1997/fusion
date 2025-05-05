// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    billFacilities: [],
    filteredBillFacilities: [],
    salesWithoutPo: [],
    fetchBillFacilities: () => Promise.resolve(),
    fetchSalesWithoutPo: () => Promise.resolve(),
    deleteSalesOrderWithoutPo: () => Promise.resolve(),
    setLoading: () => { }
}


const SalesOrdersContext = createContext(defaultProvider)

const SalesOrdersProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [billFacilities, setBillFacilities] = useState([])
    const [filteredBillFacilities, setFilteredBillFacilities] = useState([])
    const [salesWithoutPo, setSalesWithoutPo] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchBillFacilities = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getBillFacility,
                method: 'GET',
                token
            })

            setBillFacilities(response || [])
            return response
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }



    const fetchSalesWithoutPo = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getSalesWithoutPo,
                method: 'GET',
                token
            })

            setSalesWithoutPo(response || [])
            return response
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const deleteSalesOrderWithoutPo = async soNumber => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('del-so-num', soNumber)

            const response = await apiRequest({
                url: settingsConfig.deleteSalesOrderWithoutPo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            toast.success(response?.message)
            return response
        } catch (error) {
            console.error('Error deleting sales order:', error)
            toast.error(error.response?.data?.message || 'Failed to delete sales order')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        billFacilities,
        salesWithoutPo,
        filteredBillFacilities,
        fetchBillFacilities,
        fetchSalesWithoutPo,
        deleteSalesOrderWithoutPo,
        setLoading
    }

    return <SalesOrdersContext.Provider value={values}>{children}</SalesOrdersContext.Provider>
}

export { SalesOrdersContext, SalesOrdersProvider }
