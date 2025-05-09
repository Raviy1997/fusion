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
    salesWithPo: [],
    productBestPrice: [],
    orderPreview: null,
    fetchBillFacilities: () => Promise.resolve(),
    fetchSalesWithoutPo: () => Promise.resolve(),
    deleteSalesOrderWithoutPo: () => Promise.resolve(),
    billFacilityConfirm: () => Promise.resolve(),
    fetchSalesWithPo: () => Promise.resolve(),
    saveOrderInBillFacilityConfirm: () => Promise.resolve(),
    createOrderInBillFacilityConfirm: () => Promise.resolve(),
    fetchProductBestPrice: () => Promise.resolve(),
    fetchOrderPreview: () => Promise.resolve(),
    createDuplicateOrderPo: () => Promise.resolve(),
    setLoading: () => { }
}


const SalesOrdersContext = createContext(defaultProvider)

const SalesOrdersProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [billFacilities, setBillFacilities] = useState([])
    const [filteredBillFacilities, setFilteredBillFacilities] = useState([])
    const [salesWithoutPo, setSalesWithoutPo] = useState([])
    const [salesWithPo, setSalesWithPo] = useState([])
    const [productBestPrice, setProductBestPrice] = useState([])
    const [orderPreview, setOrderPreview] = useState([])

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

    const billFacilityConfirm = async ({
        submissionType,
        customerNumber,
        soNum,
        salesRepFieldVisibleStatus,
        soSalesRepId,
        soSalesRepUsername,
        items
    }) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('submission-type', submissionType)
            formData.append('customer-number', customerNumber)
            formData.append('so-num', soNum)
            formData.append('sales-rep-field-visible-status', salesRepFieldVisibleStatus)
            formData.append('so-sales-rep-id', soSalesRepId)
            formData.append('so-sales-rep-username', soSalesRepUsername)
            formData.append('items', JSON.stringify(items))

            const response = await apiRequest({
                url: settingsConfig.billFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            toast.success(response.message)
            return response
        } catch (error) {
            console.error('Error confirming bill facility:', error)
            toast.error(error.response?.data?.message || 'Failed to confirm bill facility')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchSalesWithPo = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getSalesWithPo,
                method: 'GET',
                token
            })

            setSalesWithPo(response || [])
            return response
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const saveOrderInBillFacilityConfirm = async formDataValues => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()

            formData.append('customer_number', formDataValues.customer_number)
            formData.append('submission_type', formDataValues.submission_type)
            formData.append('so_sales_rep_id', formDataValues.so_sales_rep_id)
            formData.append('so_sales_rep_username', formDataValues.so_sales_rep_username)
            formData.append('is_this_metalogix_sales_order', formDataValues.is_this_metalogix_sales_order)
            formData.append('is_item_has_override_price_request', formDataValues.is_item_has_override_price_request)
            formData.append('is_so_items_has_LMR_implant', formDataValues.is_so_items_has_LMR_implant)

            formData.append('facility-po', formDataValues.facility_po)
            formData.append('tray-number', formDataValues.tray_number)
            formData.append('date-of-surgery', formDataValues.date_of_surgery)
            formData.append('physician-name', formDataValues.physician_name)
            formData.append('patient-number', formDataValues.patient_number)
            formData.append('internal-note', formDataValues.internal_note)
            formData.append('signature', formDataValues.signature)
            formData.append('external-note', formDataValues.external_note)

            formData.append('billTo-name', formDataValues.billTo.name)
            formData.append('billTo-address', formDataValues.billTo.address)
            formData.append('billTo-city', formDataValues.billTo.city)
            formData.append('billTo-state', formDataValues.billTo.state)
            formData.append('billTo-zipcode', formDataValues.billTo.zipcode)
            formData.append('billTo-country', formDataValues.billTo.country)

            formData.append('shipTo-name', formDataValues.shipTo.name)
            formData.append('shipTo-address', formDataValues.shipTo.address)
            formData.append('shipTo-city', formDataValues.shipTo.city)
            formData.append('shipTo-state', formDataValues.shipTo.state)
            formData.append('shipTo-zipcode', formDataValues.shipTo.zipcode)
            formData.append('shipTo-country', formDataValues.shipTo.country)

            formData.append('order-items', JSON.stringify(formDataValues.order_items))

            formData.append('is-bill-shipping-handling', formDataValues.is_bill_shipping_handling)
            formData.append('bill-shipping-handling-price', formDataValues.bill_shipping_handling_price)
            formData.append('is-bill-processing', formDataValues.is_bill_processing)
            formData.append('bill-processing-price', formDataValues.bill_processing_price)

            formData.append('so-num', formDataValues.so_num || '')
            formData.append('invoice-facility', formDataValues.invoice_facility || '')
            formData.append('doctor-satisfaction', formDataValues.doctor_satisfaction || '')
            formData.append('lmr-comments', formDataValues.lmr_comments || '')
            formData.append('btn-type', formDataValues.btn_type || 'Save-Progress')

            const response = await apiRequest({
                url: settingsConfig.saveOrderInBillFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            toast.success(response.message || 'Order saved successfully')
            return response
        } catch (error) {
            console.error('Error saving order:', error)
            toast.error(error.response?.data?.message || 'Failed to save order')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const createOrderInBillFacilityConfirm = async formDataValues => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()

            formData.append('customer_number', formDataValues.customer_number)
            formData.append('submission_type', formDataValues.submission_type)
            formData.append('so_sales_rep_id', formDataValues.so_sales_rep_id)
            formData.append('so_sales_rep_username', formDataValues.so_sales_rep_username)
            formData.append('is_this_metalogix_sales_order', formDataValues.is_this_metalogix_sales_order)
            formData.append('is_item_has_override_price_request', formDataValues.is_item_has_override_price_request)
            formData.append('is_so_items_has_LMR_implant', formDataValues.is_so_items_has_LMR_implant)

            formData.append('facility-po', formDataValues.facility_po)
            formData.append('tray-number', formDataValues.tray_number)
            formData.append('date-of-surgery', formDataValues.date_of_surgery)
            formData.append('physician-name', formDataValues.physician_name)
            formData.append('patient-number', formDataValues.patient_number)
            formData.append('internal-note', formDataValues.internal_note)
            formData.append('signature', formDataValues.signature)
            formData.append('external-note', formDataValues.external_note)

            formData.append('billTo-name', formDataValues.billTo.name)
            formData.append('billTo-address', formDataValues.billTo.address)
            formData.append('billTo-city', formDataValues.billTo.city)
            formData.append('billTo-state', formDataValues.billTo.state)
            formData.append('billTo-zipcode', formDataValues.billTo.zipcode)
            formData.append('billTo-country', formDataValues.billTo.country)

            formData.append('shipTo-name', formDataValues.shipTo.name)
            formData.append('shipTo-address', formDataValues.shipTo.address)
            formData.append('shipTo-city', formDataValues.shipTo.city)
            formData.append('shipTo-state', formDataValues.shipTo.state)
            formData.append('shipTo-zipcode', formDataValues.shipTo.zipcode)
            formData.append('shipTo-country', formDataValues.shipTo.country)

            formData.append('order-items', JSON.stringify(formDataValues.order_items))

            formData.append('is-bill-shipping-handling', formDataValues.is_bill_shipping_handling)
            formData.append('bill-shipping-handling-price', formDataValues.bill_shipping_handling_price)
            formData.append('is-bill-processing', formDataValues.is_bill_processing)
            formData.append('bill-processing-price', formDataValues.bill_processing_price)

            formData.append('so-num', formDataValues.so_num || '')
            formData.append('invoice-facility', formDataValues.invoice_facility || '')
            formData.append('doctor-satisfaction', formDataValues.doctor_satisfaction || '')
            formData.append('lmr-comments', formDataValues.lmr_comments || '')
            formData.append('btn-type', formDataValues.btn_type || 'Save-Progress')

            const response = await apiRequest({
                url: settingsConfig.createOrderInBillFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            toast.success(response.message || 'Order saved successfully')
            return response
        } catch (error) {
            console.error('Error saving order:', error)
            toast.error(error.response?.data?.message || 'Failed to save order')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchProductBestPrice = async (payload) => {
        console.log(payload, "payload")
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('customer_name', payload?.customerName)
            formData.append('product_number', JSON.stringify(payload?.productNumbers))

            const response = await apiRequest({
                url: settingsConfig.getProductBestPrice,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            setProductBestPrice(response)
            return response
        } catch (error) {
            console.error('Error fetching product best price:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch product best price')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchOrderPreview = async (soNum) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('so_num', soNum)

            const response = await apiRequest({
                url: settingsConfig.getOrderPreview,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            setOrderPreview(response)
            return response
        } catch (error) {
            console.error('Error fetching order preview:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order preview')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const createDuplicateOrderPo = async ({ pageName, soNum }) => {
        console.log(pageName, soNum)
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('page-name', pageName)
            formData.append('so-num', soNum)

            const response = await apiRequest({
                url: settingsConfig.createDuplicateOrder,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            toast.success(response.message || 'Order duplicated successfully')
            return response
        } catch (error) {
            console.error('Error duplicating order:', error)
            toast.error(error.response?.data?.message || 'Failed to duplicate order')
            throw error
        } finally {
            setLoading(false)
        }
    }





    const values = {
        loading,
        billFacilities,
        salesWithoutPo,
        salesWithPo,
        filteredBillFacilities,
        productBestPrice,
        orderPreview,
        fetchBillFacilities,
        fetchSalesWithoutPo,
        deleteSalesOrderWithoutPo,
        billFacilityConfirm,
        fetchSalesWithPo,
        saveOrderInBillFacilityConfirm,
        createOrderInBillFacilityConfirm,
        fetchProductBestPrice,
        fetchOrderPreview,
        createDuplicateOrderPo,
        setLoading
    }

    return <SalesOrdersContext.Provider value={values}>{children}</SalesOrdersContext.Provider>
}

export { SalesOrdersContext, SalesOrdersProvider }
