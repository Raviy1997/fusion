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
    pdfResponse: null,
    acuityDoctors: [],
    updatedCartItem: null,
    editBillFacilities: [],
    exportCsvResponse: null,
    overrideRequest: [],
    overrideRequestOrderDetails: null,
    facilityPricingStatus: null,
    filteredSalesWithoutPo: [],
    filteredSalesWithPo: [],
    filteredOverrideRequest: [],
    filteredProductsByDivision: [],
    myFacilities: [],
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
    fetchSingleProductPdf: () => Promise.resolve(),
    fetchSearchAcuityDoctor: () => Promise.resolve(),
    updateCartItem: () => Promise.resolve(),
    fetchEditItem: () => Promise.resolve(),
    sendEmailOrder: () => Promise.resolve(),
    fetchAddPo: () => Promise.resolve(),
    exportCsv: () => Promise.resolve(),
    fetchMetalogixProductsPdf: () => Promise.resolve(),
    fetchOverrideRequestOrders: () => Promise.resolve(),
    fetchOverrideRequestOrderDetails: () => Promise.resolve(),
    approvedOverrideRequestOrder: () => Promise.resolve(),
    deniedOverrideRequestOrder: () => Promise.resolve(),
    fetchFilteredOrderWithPoDate: () => Promise.resolve(),
    fetchLapilockProductsPdf: () => Promise.resolve(),
    fetchFacilityPricingStatus: () => Promise.resolve(),
    fetchFilteredSalesWithoutPo: () => Promise.resolve(),
    fetchFilteredSalesWithPo: () => Promise.resolve(),
    getFacilityAlternateEmail: () => Promise.resolve(),
    fetchFilteredOverrideRequest: () => Promise.resolve(),
    fetchProductsByDivision: () => Promise.resolve(),
    fetchRequestRestockCase: () => Promise.resolve(),
    fetchSearchMyFacilities: () => Promise.resolve(),
    setLoading: () => { }
}


const SalesOrdersContext = createContext(defaultProvider)

const SalesOrdersProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [billFacilities, setBillFacilities] = useState([])
    const [editBillFacilities, setEditBillFacilities] = useState([])
    const [filteredBillFacilities, setFilteredBillFacilities] = useState([])
    const [salesWithoutPo, setSalesWithoutPo] = useState([])
    const [salesWithPo, setSalesWithPo] = useState([])
    const [productBestPrice, setProductBestPrice] = useState([])
    const [orderPreview, setOrderPreview] = useState(null)
    const [pdfResponse, setPdfResponse] = useState(null)
    const [acuityDoctors, setAcuityDoctors] = useState([])
    const [updatedCartItem, setUpdatedCartItem] = useState(null)
    const [exportCsvResponse, setExportCsvResponse] = useState(null)
    const [overrideRequest, setOverrideRequest] = useState([])
    const [overrideRequestOrderDetails, setOverrideRequestOrderDetails] = useState([])
    const [facilityPricingStatus, setFacilityPricingStatus] = useState(null)
    const [filteredSalesWithoutPo, setFilteredSalesWithoutPo] = useState([])
    const [filteredSalesWithPo, setFilteredSalesWithPo] = useState([])
    const [filteredOverrideRequest, setFilteredOverrideRequest] = useState([])
    const [filteredProductsByDivision, setFilteredProductsByDivision] = useState([])
    const [myFacilities, setMyFacilities] = useState([])





    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchBillFacilities = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getBillFacility,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setBillFacilities(response?.data || [])
                // toast.success(response?.message)
                return response
            } else {
                toast.error(response?.message || 'Failed to fetch bill facilities')
            }
            // setBillFacilities(response?.data || [])
            // return response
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSalesWithoutPo(response || [])
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredSalesWithoutPo = async (salesPersonIds, locationGroupIds, stateIds) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('salesperson', salesPersonIds)
            formData.append('location_group', locationGroupIds)
            formData.append('states', stateIds)

            const response = await apiRequest({
                url: settingsConfig.getSalesWithoutPo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSalesWithoutPo(response?.data || [])
                toast.success(response?.data?.message)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredSalesWithPo = async (formattedRange, salesPersonIds, locationGroupIds, stateIds) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('daterange', formattedRange)
            formData.append('salesperson', salesPersonIds)
            formData.append('location_group', locationGroupIds)
            formData.append('states', stateIds)

            const response = await apiRequest({
                url: settingsConfig.getSalesWithPo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSalesWithPo(response?.data || [])
                toast.success(response?.message)
                return response
            } else {
                toast.error(response.message)
            }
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                return response
            } else {
                toast.error(response?.message)
            }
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
        items,
        divisionID,
        fusionFacilityId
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
            formData.append('division-id', divisionID)
            formData.append('fusion_facility_id', fusionFacilityId)

            const response = await apiRequest({
                url: settingsConfig.billFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error confirming bill facility:', error)
            toast.error(error?.response?.data?.message || 'Failed to confirm bill facility')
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSalesWithPo(response || [])
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const saveOrderInBillFacilityConfirm = async (formDataValues) => {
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
            if (formDataValues.floor_override_reason) {
                formData.append('floor_override_reason', formDataValues.floor_override_reason)
            }
            formDataValues.surgeryTypes?.forEach(item => {
                formData.append('surgery-type', item.id)
            })
            formData.append('division_id', formDataValues.division_id || '')
            formData.append('fusion_facility_id', formDataValues.fusion_facility_id || '')

            const response = await apiRequest({
                url: settingsConfig.saveOrderInBillFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Order saved successfully')
                return response
            }
            else {
                toast.error(response?.message)
            }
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

            // formData.append('customer_number', formDataValues.customer_number)
            // formData.append('submission_type', formDataValues.submission_type)
            // formData.append('so_sales_rep_id', formDataValues.so_sales_rep_id)
            // formData.append('so_sales_rep_username', formDataValues.so_sales_rep_username)
            // formData.append('is_this_metalogix_sales_order', formDataValues.is_this_metalogix_sales_order)
            // formData.append('is_item_has_override_price_request', formDataValues.is_item_has_override_price_request)
            // formData.append('is_so_items_has_LMR_implant', formDataValues.is_so_items_has_LMR_implant)

            // formData.append('facility-po', formDataValues.facility_po)
            // formData.append('tray-number', formDataValues.tray_number)
            // formData.append('date-of-surgery', formDataValues.date_of_surgery)
            // formData.append('physician-name', formDataValues.physician_name)
            // formData.append('patient-number', formDataValues.patient_number)
            // formData.append('internal-note', formDataValues.internal_note)
            // formData.append('signature', formDataValues.signature)
            // formData.append('external-note', formDataValues.external_note)

            // formData.append('billTo-name', formDataValues.billTo.name)
            // formData.append('billTo-address', formDataValues.billTo.address)
            // formData.append('billTo-city', formDataValues.billTo.city)
            // formData.append('billTo-state', formDataValues.billTo.state)
            // formData.append('billTo-zipcode', formDataValues.billTo.zipcode)
            // formData.append('billTo-country', formDataValues.billTo.country)

            // formData.append('shipTo-name', formDataValues.shipTo.name)
            // formData.append('shipTo-address', formDataValues.shipTo.address)
            // formData.append('shipTo-city', formDataValues.shipTo.city)
            // formData.append('shipTo-state', formDataValues.shipTo.state)
            // formData.append('shipTo-zipcode', formDataValues.shipTo.zipcode)
            // formData.append('shipTo-country', formDataValues.shipTo.country)

            // formData.append('order-items', JSON.stringify(formDataValues.order_items))

            // formData.append('is-bill-shipping-handling', formDataValues.is_bill_shipping_handling)
            // formData.append('bill-shipping-handling-price', formDataValues.bill_shipping_handling_price)
            // formData.append('is-bill-processing', formDataValues.is_bill_processing)
            // formData.append('bill-processing-price', formDataValues.bill_processing_price)

            // formData.append('so-num', formDataValues.so_num || '')
            // formData.append('invoice-facility', formDataValues.invoice_facility || '')
            // formData.append('doctor-satisfaction', formDataValues.doctor_satisfaction || '')
            // formData.append('lmr-comments', formDataValues.lmr_comments || '')
            // formData.append('btn-type', formDataValues.btn_type || 'Save-Progress')
            // formDataValues.surgeryTypes?.forEach(item => {
            //     formData.append('surgery-type', item.id)
            // })


            if (formDataValues.customer_number) formData.append('customer_number', formDataValues.customer_number)
            if (formDataValues.submission_type) formData.append('submission_type', formDataValues.submission_type)
            if (formDataValues.so_sales_rep_id) formData.append('so_sales_rep_id', formDataValues.so_sales_rep_id)
            if (formDataValues.so_sales_rep_username) formData.append('so_sales_rep_username', formDataValues.so_sales_rep_username)
            if (formDataValues.is_this_metalogix_sales_order) formData.append('is_this_metalogix_sales_order', formDataValues.is_this_metalogix_sales_order)
            if (formDataValues.is_item_has_override_price_request) formData.append('is_item_has_override_price_request', formDataValues.is_item_has_override_price_request)
            if (formDataValues.is_so_items_has_LMR_implant) formData.append('is_so_items_has_LMR_implant', formDataValues.is_so_items_has_LMR_implant)

            if (formDataValues.facility_po) formData.append('facility-po', formDataValues.facility_po)
            if (formDataValues.tray_number.length > 0) formData.append('tray-number', formDataValues.tray_number)
            if (formDataValues.date_of_surgery) formData.append('date-of-surgery', formDataValues.date_of_surgery)
            if (formDataValues.physician_name) formData.append('physician-name', formDataValues.physician_name)
            if (formDataValues.patient_number) formData.append('patient-number', formDataValues.patient_number)
            if (formDataValues.internal_note) formData.append('internal-note', formDataValues.internal_note)
            if (formDataValues.signature) formData.append('signature', formDataValues.signature)
            if (formDataValues.external_note) formData.append('external-note', formDataValues.external_note)

            if (formDataValues.billTo?.name) formData.append('billTo-name', formDataValues.billTo.name)
            if (formDataValues.billTo?.address) formData.append('billTo-address', formDataValues.billTo.address)
            if (formDataValues.billTo?.city) formData.append('billTo-city', formDataValues.billTo.city)
            if (formDataValues.billTo?.state) formData.append('billTo-state', formDataValues.billTo.state)
            if (formDataValues.billTo?.zipcode) formData.append('billTo-zipcode', formDataValues.billTo.zipcode)
            if (formDataValues.billTo?.country) formData.append('billTo-country', formDataValues.billTo.country)

            if (formDataValues.shipTo?.name) formData.append('shipTo-name', formDataValues.shipTo.name)
            if (formDataValues.shipTo?.address) formData.append('shipTo-address', formDataValues.shipTo.address)
            if (formDataValues.shipTo?.city) formData.append('shipTo-city', formDataValues.shipTo.city)
            if (formDataValues.shipTo?.state) formData.append('shipTo-state', formDataValues.shipTo.state)
            if (formDataValues.shipTo?.zipcode) formData.append('shipTo-zipcode', formDataValues.shipTo.zipcode)
            if (formDataValues.shipTo?.country) formData.append('shipTo-country', formDataValues.shipTo.country)

            if (formDataValues.order_items?.length) formData.append('order-items', JSON.stringify(formDataValues.order_items))

            formData.append('is-bill-shipping-handling', formDataValues.is_bill_shipping_handling)
            formData.append('bill-shipping-handling-price', formDataValues.bill_shipping_handling_price)
            formData.append('is-bill-processing', formDataValues.is_bill_processing)
            formData.append('bill-processing-price', formDataValues.bill_processing_price)

            if (formDataValues.so_num) formData.append('so-num', formDataValues.so_num)
            if (formDataValues.invoice_facility) formData.append('invoice-facility', formDataValues.invoice_facility)
            if (formDataValues.doctor_satisfaction) formData.append('doctor-satisfaction', formDataValues.doctor_satisfaction)
            if (formDataValues.lmr_comments) formData.append('lmr-comments', formDataValues.lmr_comments)
            formData.append('btn-type', formDataValues.btn_type || 'Save-Progress')
            formDataValues.surgeryTypes?.forEach(item => {
                if (item?.id) formData.append('surgery-type', item.id)
            })
            formData.append('division_id', formDataValues.division_id || '')
            formData.append('fusion_facility_id', formDataValues.fusion_facility_id || '')

            const response = await apiRequest({
                url: settingsConfig.createOrderInBillFacilityConfirm,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Order saved successfully')
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error saving order:', error)
            toast.error(error.response?.data?.message || 'Failed to save order')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchProductBestPrice = async (payload) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('customer_name', payload?.customerName)
            if (payload?.productNumbers) {
                formData.append('product_number', JSON.stringify(payload?.productNumbers))
            } else {
                formData.append('product_number', JSON.stringify([]))
            }
            formData.append('fusion_facility_id', payload?.fusionFacilityId)

            const response = await apiRequest({
                url: settingsConfig.getProductBestPrice,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductBestPrice(response)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching product best price:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch product best price')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchOrderPreview = async (orderId) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('order_id', orderId)

            const response = await apiRequest({
                url: `${settingsConfig.getOrderPreview}?order_id=${orderId}`,
                method: 'GET',
                token,
                // headers: {
                //     'Content-Type': 'application/x-www-form-urlencoded'
                // },
                // data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setOrderPreview(response)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching order preview:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order preview')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const createDuplicateOrderPo = async ({ pageName, soNum }) => {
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Order duplicated successfully')
                return response
            } else { }
        } catch (error) {
            console.error('Error duplicating order:', error)
            toast.error(error.response?.data?.message || 'Failed to duplicate order')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const fetchSingleProductPdf = async (estimateId) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getSingleProductPdf}/${estimateId}/`,
                method: 'GET',
                token,
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                toast.success(response.message)
                setPdfResponse(response)
                setLoading(false)

            } else if (response.messageCode === 200 && response.messageType === 'warning') {
                toast.error(response.message)
                setLoading(false)

            }
            else {
                toast.error(response.message)
                setLoading(false)

            }
            return response
        } catch (error) {
            console.error('Error fetching SO estimate PDF:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch estimate')
        } finally {
            setLoading(false)
        }
    }


    const fetchMetalogixProductsPdf = async (estimateId, type) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getMetalogixProductPdf}/${estimateId}/${type}/`,
                method: 'GET',
                token,
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                toast.success(response.message)
                setPdfResponse(response)
            } else if (response.messageCode === 200 && response.messageType === 'warning') {
                toast.error(response.message)
            }
            else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching SO estimate PDF:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch estimate')
        } finally {
            setLoading(false)
        }
    }


    const fetchSearchAcuityDoctor = async (soSalesRepID, searchText, pageNum = 1) => {
        // setLoading(true);

        // Build URL-encoded form data
        const formData = new URLSearchParams();
        formData.append('so_sales_rep_id', soSalesRepID);
        formData.append('page', pageNum);
        if (searchText) {
            formData.append('search-text', searchText);
        }

        try {
            const response = await apiRequest({
                url: settingsConfig.getacuityDoctors,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                data: formData.toString(),
                token,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setAcuityDoctors(response);
                return response;
            } else { }
        } catch (error) {
            toast.error(error?.response?.data?.message);
        } finally {
            // setLoading(false);
        }
    };

    const updateCartItem = async ({
        product_number,
        qty,
        unit_price,
        lot_num = '',
        note = '',
        total_price,
        default_unit_price,
        cart_type = 'invoice',
        so_num
    }) => {

        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('product_number', product_number)
            formData.append('qty', qty)
            formData.append('unit_price', unit_price)
            formData.append('lot_num', lot_num)
            formData.append('note', note)
            formData.append('total_price', total_price)
            formData.append('default_unit_price', default_unit_price)
            formData.append('cart_type', cart_type)
            formData.append('order_id', so_num || '')

            const response = await apiRequest({
                url: settingsConfig.updateCartItem,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setBillFacilities(response?.data || [])
                toast.success(response.message || 'Cart item updated successfully')
                // fetchBillFacilities()
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error updating cart item:', error)
            toast.error(error.response?.data?.message || 'Failed to update cart item')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchEditItem = async (soNum) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getBillFacility}?so_num=${encodeURIComponent(soNum)}`,
                method: 'GET',
                token,
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // await fetchBillFacilities()
                setEditBillFacilities(response?.data)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching edit item:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch item details')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const sendEmailOrder = async ({
        so_num,
        is_this_mixed_metalogix_so,
        to_email,
        cc_email,
        subject,
        message,
        attachment
    }) => {
        setLoading(true)

        try {
            const formData = new FormData()
            formData.append('email-so-num', so_num)
            formData.append('is_this_mixed_metalogix_so', is_this_mixed_metalogix_so)
            formData.append('to', to_email)
            formData.append('cc', cc_email)
            formData.append('subject', subject)
            formData.append('message', message)
            if (attachment) {
                formData.append('attachment', attachment)
            }

            const response = await apiRequest({
                url: settingsConfig.sendEmailOrder,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                data: formData
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message)
                setUpdatedCartItem(response)
                return response
            } else { }
        } catch (error) {
            console.error('Error sending email order:', error)
            toast.error(error.response?.data?.message || 'Failed to send email order')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchAddPo = async (soNum) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('po-so-num', soNum)

            const response = await apiRequest({
                url: settingsConfig.getAddPO,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error duplicating order:', error)
            toast.error(error.response?.data?.message)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const exportCsv = async (facility, soNum) => {
        setLoading(true)

        try {
            const formData = new FormData()
            formData.append('facility', facility)
            formData.append('so__num', soNum)

            const response = await apiRequest({
                url: settingsConfig.exportCsv,
                method: 'POST',
                token,
                data: formData
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message)
                setExportCsvResponse(response)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error exporting CSV:', error)
            toast.error(error.response?.data?.message || 'Failed to export CSV')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchOverrideRequestOrders = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getOverrideRequest,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setOverrideRequest(response?.data || [])
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const fetchOverrideRequestOrderDetails = async (soNum) => {
        setLoading(true)

        try {

            const formData = new URLSearchParams()
            formData.append('so_num', soNum)

            const response = await apiRequest({
                url: settingsConfig.getOverrideRequestDetails,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setOverrideRequestOrderDetails(response?.data || [])
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const approvedOverrideRequestOrder = async (soNum, approvedPricesObj, multiplierOption = null) => {
        setLoading(true)

        try {

            const formData = new URLSearchParams()
            formData.append('so-num', soNum)

            Object.values(approvedPricesObj).forEach(price => {
                formData.append('approved-price', price)
            })

            formData.append('approved-prices', JSON.stringify(approvedPricesObj))

            if (multiplierOption) {
                formData.append('multiplier_option', multiplierOption)
            }

            const response = await apiRequest({
                url: settingsConfig.approvedOverrideRequest,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }


    const deniedOverrideRequestOrder = async (soNum, reason) => {
        setLoading(true)

        try {

            const formData = new URLSearchParams()
            formData.append('so_num', soNum)
            formData.append('denial_reason', reason)

            const response = await apiRequest({
                url: settingsConfig.deniedOverrideRequest,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }


    const fetchFilteredOrderWithPoDate = async (daterange) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('daterange', daterange)

            const response = await apiRequest({
                url: settingsConfig.getSalesWithPo,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setSalesWithPo(response || [])
                return response
            }
            else { }
        } catch (error) {
            console.error('Error fetching filtered orders with PO date:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch orders')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchLapilockProductsPdf = async (estimateId, type) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getLapilockProductPdf}/${estimateId}/${type}/`,
                method: 'GET',
                token,
            })
            if (response.messageCode === 200 && response.messageType === 'success') {
                toast.success(response.message)
                setPdfResponse(response)
            } else if (response.messageCode === 200 && response.messageType === 'warning') {
                toast.error(response.message)
            } else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching SO estimate PDF:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch estimate')
        } finally {
            setLoading(false)
        }
    }


    const fetchFacilityPricingStatus = async (customerName, fusionFacilityId) => {
        setLoading(true);

        try {
            const encodedName = encodeURIComponent(customerName);
            const encodedFacilityId = encodeURIComponent(fusionFacilityId);
            const response = await apiRequest({
                url: `${settingsConfig.getFacilityPricingStatus}?customer_name=${encodedName}&fusion_facility_id=${encodedFacilityId}`,
                method: 'GET',
                token,
            });
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFacilityPricingStatus(response?.data);
                return response;
            } else { setFacilityPricingStatus(null) }
        } catch (error) {
            console.error('Error fetching facility pricing status:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch pricing status');
        } finally {
            setLoading(false);
        }
    };

    const getFacilityAlternateEmail = async (facility, facilityId) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('facility_name', facility)
            formData.append('fusion_facility_id', facilityId)

            const response = await apiRequest({
                url: settingsConfig.getFacilityAlternateEmail,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // toast.success(response?.message)
            } else { }
            return response
        } catch (error) {
            console.error('Error deleting sales order:', error)
            toast.error(error.response?.data?.message || 'Failed to delete sales order')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredOverrideRequest = async (stateIds) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('states', stateIds)

            const response = await apiRequest({
                url: settingsConfig.getOverrideRequest,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredOverrideRequest(response?.data || [])
                toast.success(response?.message)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }


    const fetchProductsByDivision = async (divisionID, changeDivisionId) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('division_id', divisionID)
            formData.append('is_division_changed', changeDivisionId)

            const response = await apiRequest({
                url: settingsConfig.getProductsByDivision,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredProductsByDivision(response?.data || [])
            } else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const fetchRequestRestockCase = async (orderID) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('sales_order_id', orderID)

            const response = await apiRequest({
                url: settingsConfig.getRequestRestockSalesOrder,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
            } else {
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching bill facilities:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch bill facilities')
        } finally {
            setLoading(false)
        }
    }

    const fetchSearchMyFacilities = async (soSalesRepID, searchText, pageNum = 1) => {
        // setLoading(true);

        const formData = new URLSearchParams();
        formData.append('so_sales_rep_id', soSalesRepID);
        formData.append('page', pageNum);
        if (searchText) {
            formData.append('search-text', searchText);
        }

        try {
            const response = await apiRequest({
                url: settingsConfig.getSearchMyFacilities,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                data: formData.toString(),
                token,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                if (response?.data?.searched_facilities?.length > 0) {
                    setMyFacilities(response?.data);
                }
            } else { }
            return response;
        } catch (error) {
            toast.error(error?.response?.data?.message);
        } finally {
            // setLoading(false);
        }
    };

    const values = {
        loading,
        billFacilities,
        salesWithoutPo,
        salesWithPo,
        filteredBillFacilities,
        productBestPrice,
        orderPreview,
        pdfResponse,
        acuityDoctors,
        updatedCartItem,
        editBillFacilities,
        exportCsvResponse,
        overrideRequest,
        overrideRequestOrderDetails,
        facilityPricingStatus,
        filteredSalesWithoutPo,
        filteredSalesWithPo,
        filteredOverrideRequest,
        filteredProductsByDivision,
        myFacilities,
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
        fetchSingleProductPdf,
        fetchMetalogixProductsPdf,
        fetchSearchAcuityDoctor,
        updateCartItem,
        fetchEditItem,
        sendEmailOrder,
        fetchAddPo,
        exportCsv,
        fetchOverrideRequestOrders,
        fetchOverrideRequestOrderDetails,
        approvedOverrideRequestOrder,
        deniedOverrideRequestOrder,
        fetchFilteredOrderWithPoDate,
        fetchLapilockProductsPdf,
        fetchFacilityPricingStatus,
        fetchFilteredSalesWithoutPo,
        fetchFilteredSalesWithPo,
        getFacilityAlternateEmail,
        fetchFilteredOverrideRequest,
        fetchProductsByDivision,
        fetchRequestRestockCase,
        fetchSearchMyFacilities,
        setLoading
    }

    return <SalesOrdersContext.Provider value={values}>{children}</SalesOrdersContext.Provider>
}

export { SalesOrdersContext, SalesOrdersProvider }