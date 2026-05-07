// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    savedOrders: [],
    submittedOrders: [],
    requestInventoryData: [],
    productRequestInventoryData: null,
    trackingData: null,
    filteredSavedOrders: [],
    filteredSubmittedOrders: [],
    fetchSavedOrders: () => Promise.resolve(),
    fetchSubmittedOrders: () => Promise.resolve(),
    fetchRequestInventory: () => Promise.resolve(),
    fetchProductRequestInventory: () => Promise.resolve(),
    saveProgress: () => Promise.resolve(),
    requestInventoryConfirmation: () => Promise.resolve(),
    placeInventoryOrder: () => Promise.resolve(),
    saveProgressInventoryOrder: () => Promise.resolve(),
    fetchOrderShipTracking: () => Promise.resolve(),
    deleteInventoryOrder: () => Promise.resolve(),
    fetchEditOrderDetails: () => Promise.resolve(),
    fetchRestockRequestInventoryDetails: () => Promise.resolve(),
    restockRequestNotNeeded: () => Promise.resolve(),
    restockRequestPlaceOrder: () => Promise.resolve(),
    fetchFilteredSavedOrders: () => Promise.resolve(),
    fetchFilteredSubmittedOrders: () => Promise.resolve(),
    setLoading: () => { }
}


const InventoryOrdersContext = createContext(defaultProvider)

const InventoryOrdersProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [savedOrders, setSavedOrders] = useState([])
    const [submittedOrders, setsubmittedOrders] = useState([])
    const [requestInventoryData, setRequestInventoryData] = useState([])
    const [productRequestInventoryData, setProductRequestInventoryData] = useState(null)
    const [trackingData, setTrackingData] = useState(null)
    const [filteredSavedOrders, setFilteredSavedOrders] = useState([])
    const [filteredSubmittedOrders, setFilteredSubmittedOrders] = useState([])


    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchSavedOrders = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getSavedOrders,
                method: 'GET',
                token
            })

            setSavedOrders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch saved orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredSavedOrders = async (salesPersonIds, locationGroupIds) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('salesperson', salesPersonIds)
            formData.append('location_group', locationGroupIds)
            const response = await apiRequest({
                url: settingsConfig.getSavedOrders,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSavedOrders(response?.data || [])
                toast.success(response?.data?.message)
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch saved orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchSubmittedOrders = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getSubmittedOrders,
                method: 'GET',
                token
            })

            setsubmittedOrders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch submitted orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredSubmittedOrders = async (formattedRange, salesPersonIds, locationGroupIds) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('daterange', formattedRange)
            formData.append('salesperson', salesPersonIds)
            formData.append('location_group', locationGroupIds)

            const response = await apiRequest({
                url: settingsConfig.getSubmittedOrders,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredSubmittedOrders(response?.data || [])
                toast.success(response?.data?.message)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch submitted orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchRequestInventory = async (orderId) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getRequestInventory,
                method: 'GET',
                token,
                params: orderId ? { orderId } : undefined,
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setRequestInventoryData(response?.data || [])
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch saved orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchProductRequestInventory = async (partNumber) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('part_number', partNumber)

            const response = await apiRequest({
                url: settingsConfig.getRequestInventory,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setProductRequestInventoryData(response || [])
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error fetching :', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch product request inventory')
        } finally {
            setLoading(false)
        }
    }

    const saveProgress = async (data, orderId) => {
        setLoading(true)

        try {
            const formData = new URLSearchParams()
            formData.append('parts', JSON.stringify(data))
            formData.append('orderId', orderId || '')

            const response = await apiRequest({
                url: settingsConfig.saveProgress,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                await fetchRequestInventory()
                toast.success(response?.message || 'Progress saved successfully')
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error saving progress:', error)
            toast.error(error?.response?.data?.message || 'Failed to save progress')
        } finally {
            setLoading(false)
        }
    }

    const requestInventoryConfirmation = async (parts, orderId) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('items', JSON.stringify(parts))
            formData.append('orderId', orderId || '')

            const response = await apiRequest({
                url: settingsConfig.requestInventoryConfirmation,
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
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error saving progress:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const placeInventoryOrder = async (data) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();
            // formData.append("locationGroupName", data.locationGroup || "");
            // formData.append("addressID", data.addressId || "");
            // formData.append("addressName", data.addressName || "");
            // formData.append("address", data.address || "");
            // formData.append("city", data.addressCity || "");
            // formData.append("zip", data.addressZip || "");
            // formData.append("state", data.addressState || "");
            // formData.append("code", data.addressCode || "");
            // formData.append("country", data.addressCountry || "");
            // formData.append('orderId', data.orderId || "");
            // formData.append('type', data.type || "");
            // formData.append('customer_name', data.customer_name || "");
            // formData.append('is_this_allograft_inventory_order', data.isAlloGraft || false);
            // formData.append("carrier", data.carrier || "");
            // formData.append("carrier-service", data.carrierService || "")
            // formData.append("notes", data.notes || "");
            // formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length || "");
            // formData.append("landing-page", data.landingPage || "");
            // formData.append("facility", data.facility || "");
            // formData.append("no-charge-po", data.noChargePo || "")
            // formData.append("arrive-by-date", data.arriveByDate || "")
            // formData.append("parts", JSON.stringify(data.parts));

            if (data.locationGroup) formData.append("locationGroupName", data.locationGroup);
            if (data.addressId) formData.append("addressID", data.addressId);
            if (data.addressName) formData.append("addressName", data.addressName);
            if (data.address) formData.append("address", data.address);
            if (data.addressCity) formData.append("city", data.addressCity);
            if (data.addressZip) formData.append("zip", data.addressZip);
            if (data.addressState) formData.append("state", data.addressState);
            if (data.addressCode) formData.append("code", data.addressCode);
            if (data.addressCountry) formData.append("country", data.addressCountry);
            if (data.orderId) formData.append('orderId', data.orderId);
            if (data.type) formData.append('type', data.type);
            if (data.customerName) formData.append('customer_name', data.customerName);
            if (data.isAlloGraft !== undefined) formData.append('is_this_allograft_inventory_order', data.isAlloGraft);
            formData.append("carrier", data.carrier || '');
            formData.append("carrier-service", data.carrierService || '');
            if (data.notes) formData.append("notes", data.notes);
            if (data.DataTables_Table_0_length) formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length);
            if (data.landingPage) formData.append("landing-page", data.landingPage);
            if (data.facility) formData.append("facility", data.facility);
            if (data.noChargePo) formData.append("no-charge-po", data.noChargePo);
            if (data.arriveByDate) formData.append("arrive-by-date", data.arriveByDate);
            if (data.parts) formData.append("parts", JSON.stringify(data.parts));
            if (data.locationGroupId) formData.append("location_group_id", data.locationGroupId);


            const response = await apiRequest({
                url: settingsConfig.placeInventoryOrder,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: formData.toString()
            })

            if (response?.messageCode === 200) {
                toast.success(response?.message)
            } else {
                toast.error(response?.message)
            }

            return response
        } catch (error) {
            console.error("Error placing order:", error);
        } finally {
            setLoading(false);
        }
    };


    const saveProgressInventoryOrder = async (data) => {
        setLoading(true);
        try {
            const formData = new URLSearchParams();
            // formData.append("locationGroupName", data.locationGroup || "");
            // formData.append("addressID", data.addressId || "");
            // formData.append("addressName", data.addressName || "");
            // formData.append("address", data.address || "");
            // formData.append("city", data.addressCity || "");
            // formData.append("zip", data.addressZip || "");
            // formData.append("state", data.addressState || "");
            // formData.append("code", data.addressCode || "");
            // formData.append("country", data.addressCountry || "");
            // formData.append('orderId', data.orderId || "");
            // formData.append('type', data.type || "");
            // formData.append('customer_name', data.customer_name || "");
            // formData.append('is_this_allograft_inventory_order', data.isAlloGraft || "");
            // formData.append("carrier", data.carrier || "");
            // formData.append("carrier-service", data.carrierService || "")
            // formData.append("notes", data.notes || "");
            // formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length || "");
            // formData.append("landing-page", data.landingPage || "");
            // formData.append("facility", data.facility || "");
            // formData.append("no-charge-po", data.noChargePo || "")
            // formData.append("arrive-by-date", data.arriveByDate || "")
            // formData.append("parts", JSON.stringify(data.parts));


            if (data.locationGroup) formData.append("locationGroupName", data.locationGroup);
            if (data.addressId) formData.append("addressID", data.addressId);
            if (data.addressName) formData.append("addressName", data.addressName);
            if (data.address) formData.append("address", data.address);
            if (data.addressCity) formData.append("city", data.addressCity);
            if (data.addressZip) formData.append("zip", data.addressZip);
            if (data.addressState) formData.append("state", data.addressState);
            if (data.addressCode) formData.append("code", data.addressCode);
            if (data.addressCountry) formData.append("country", data.addressCountry);
            formData.append('orderId', data.orderId);
            if (data.type) formData.append('type', data.type);
            if (data.customerName) formData.append('customer_name', data.customerName);
            if (data.isAlloGraft !== undefined) formData.append('is_this_allograft_inventory_order', data.isAlloGraft);
            formData.append("carrier", data.carrier || '');
            formData.append("carrier-service", data.carrierService || '');
            if (data.notes) formData.append("notes", data.notes);
            if (data.DataTables_Table_0_length) formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length);
            if (data.landingPage) formData.append("landing-page", data.landingPage);
            if (data.facility) formData.append("facility", data.facility);
            if (data.noChargePo) formData.append("no-charge-po", data.noChargePo);
            if (data.arriveByDate) formData.append("arrive-by-date", data.arriveByDate);
            if (data.parts) formData.append("parts", JSON.stringify(data.parts));
            if (data.locationGroupId) formData.append("location_group_id", data.locationGroupId);


            const response = await apiRequest({
                url: settingsConfig.saveProgressInventoryOrder,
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
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error("Error placing order:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrderShipTracking = async (toNum) => {
        setLoading(true);

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getShipTracking}?toNum=${encodeURIComponent(toNum)}`,
                method: 'GET',
                token,
                // params: {
                //     toNum: toNum,
                // },
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message);
                setTrackingData(response);
                return response;
            } else {
                toast.error(response?.message);
            }
        } catch (error) {
            console.error('Error fetching ship tracking:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch ship tracking');
        } finally {
            setLoading(false);
        }
    };


    const deleteInventoryOrder = async (orderId) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('del_orderId', orderId)

            const response = await apiRequest({
                url: settingsConfig.deleteInventorySavedOrder,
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
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error deleting sales order:', error)
            toast.error(error.response?.data?.message || 'Failed to delete sales order')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchEditOrderDetails = async (orderId) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('edit_order_id', orderId)

            const response = await apiRequest({
                url: settingsConfig.getEditOrderID,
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
                toast.error(response.message)
            }
            return response
        } catch (error) {
            console.error('Error to fetch order details:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order details')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchRestockRequestInventoryDetails = async (orderId, items, so_sales_rep_username, so_sales_rep_id) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('sales_order_id', orderId)
            formData.append('items', JSON.stringify(items))
            formData.append('so_sales_rep_username', so_sales_rep_username)
            formData.append('so_sales_rep_id', so_sales_rep_id)

            const response = await apiRequest({
                url: settingsConfig.getRestockRequestInfo,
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
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error to fetch order details:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order details')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const restockRequestNotNeeded = async (orderId) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('sales_order_id', orderId)

            const response = await apiRequest({
                url: settingsConfig.restockRequestInventoryNotNeeded,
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
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error to fetch order details:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order details')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const restockRequestPlaceOrder = async (data) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            // formData.append("locationGroupName", data.locationGroup || "");

            // if (data?.locationGroup) {
            //     formData.append(
            //         "locationGroupName",
            //         data.locationGroup?.locationGroupName || ""
            //     );
            // }
            // formData.append("addressID", data.addressId || "");
            // formData.append("addressName", data.addressName || "");
            // formData.append("address", data.address || "");
            // formData.append("city", data.addressCity || "");
            // formData.append("zip", data.addressZip || "");
            // formData.append("state", data.addressState || "");
            // formData.append("code", data.addressCode || "");
            // formData.append("country", data.addressCountry || "");
            // formData.append('sales_order_id', data.orderId || "");
            // formData.append('type', data.type || "Ship");
            // formData.append('customer_name', data.customerName || "");
            // formData.append('is_this_allograft_inventory_order', data.isAlloGraft || "");
            // formData.append("carrier", data.carrier || "");
            // if (data?.carrierService.length > 0) {
            //     formData.append(
            //         "carrier-service",
            //         data?.carrierService || ""
            //     );
            // }
            // // formData.append("carrier-service", data.carrierService || "")
            // formData.append("notes", data.notes || "");
            // formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length || "");
            // formData.append("landing-page", data.landingPage || "");
            // formData.append("facility", data.facility || "");
            // formData.append("no-charge-po", data.noChargePo || "")
            // formData.append("arrive-by-date", data.arriveByDate || "")
            // formData.append("parts", JSON.stringify(data.parts));
            // formData.append("so_sales_rep_id", data.salesRepId);
            // formData.append("so_sales_rep_username", data.salesRepUsername);
            formData.append("locationGroupName", data.locationGroup || '');
            formData.append("location_group_id", data.locationGroupId || '');

            if (data?.addressId) formData.append("addressID", data.addressId);
            if (data?.addressName) formData.append("addressName", data.addressName);
            if (data?.address) formData.append("address", data.address);
            if (data?.addressCity) formData.append("city", data.addressCity);
            if (data?.addressZip) formData.append("zip", data.addressZip);
            if (data?.addressState) formData.append("state", data.addressState);
            if (data?.addressCode) formData.append("code", data.addressCode);
            if (data?.addressCountry) formData.append("country", data.addressCountry);

            formData.append("sales_order_id", data.orderId || '');
            if (data?.type) {
                formData.append("type", data.type);
            } else {
                formData.append("type", "Ship"); // default
            }

            formData.append("customer_name", data.customerName || '');
            formData.append("is_this_allograft_inventory_order", data.isAlloGraft);

            formData.append("carrier", data.carrier);

            formData.append("carrier-service", data.carrierService || '');

            formData.append("notes", data.notes || '');
            formData.append("DataTables_Table_0_length", data.DataTables_Table_0_length || '');
            formData.append("landing-page", data.landingPage || '');
            formData.append("facility", data.facility || '');
            formData.append("no-charge-po", data.noChargePo || '');
            formData.append("arrive-by-date", data.arriveByDate || '');

            if (data?.parts && data.parts.length > 0) {
                formData.append("parts", JSON.stringify(data.parts));
            }

            formData.append("so_sales_rep_id", data.salesRepId || '');
            formData.append("so_sales_rep_username", data.salesRepUsername || '');


            const response = await apiRequest({
                url: settingsConfig.restockRequestInventoryPlaceOrder,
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
            console.error('Error to fetch order details:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch order details')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        savedOrders,
        submittedOrders,
        requestInventoryData,
        trackingData,
        filteredSavedOrders,
        filteredSubmittedOrders,
        fetchSavedOrders,
        fetchSubmittedOrders,
        fetchRequestInventory,
        fetchProductRequestInventory,
        saveProgress,
        requestInventoryConfirmation,
        placeInventoryOrder,
        saveProgressInventoryOrder,
        fetchOrderShipTracking,
        deleteInventoryOrder,
        fetchEditOrderDetails,
        fetchRestockRequestInventoryDetails,
        restockRequestNotNeeded,
        restockRequestPlaceOrder,
        fetchFilteredSavedOrders,
        fetchFilteredSubmittedOrders,
        setLoading
    }

    return <InventoryOrdersContext.Provider value={values} > {children}</InventoryOrdersContext.Provider >
}

export { InventoryOrdersContext, InventoryOrdersProvider }
