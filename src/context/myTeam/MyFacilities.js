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
    myFacilities: [],
    loading: true,
    filteredMyFacilities: [],
    fetchMyFacilities: () => Promise.resolve(),
    saveFacility: () => Promise.resolve(),
    fetchFilteredMyFacilities: () => Promise.resolve(),
    reportLocationClosed: () => Promise.resolve(),
    getEditFacility: () => Promise.resolve(),
    editFacility: () => Promise.resolve(),
    lockUnlockFacilityPricing: () => Promise.resolve(),
    getFacilityAddress: () => Promise.resolve(),
    fetchFilteredContractRegionalFacilities: () => Promise.resolve(),
    fetchFilteredContractRegionalMyFacilities: () => Promise.resolve(),
    fetchContractNationalFacilities: () => Promise.resolve(),
    fetchFilteredContractNationalMyFacilities: () => Promise.resolve(),
    setLoading: () => Boolean
}

const MyFacilitiesContext = createContext(defaultProvider)

const MyFacilitiesProvider = ({ children }) => {
    const [myFacilities, setmyFacilities] = useState(null)
    const [loading, setLoading] = useState(false)
    const [filteredMyFacilities, setFilteredMyFacilities] = useState(null)
    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchMyFacilities = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getMyFacilities,
                method: 'GET',
                token
            })
            setmyFacilities(response.data)
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        }
        setLoading(false)
    }

    const saveFacility = async (formDataValues) => {
        setLoading(true);

        const data = new FormData();

        data.append('customer_name', formDataValues.customer_name || '');
        data.append('contact_name', formDataValues.contact_name || '');
        data.append('contact_email', formDataValues.contact_email || '');
        data.append('contact_phone', formDataValues.contact_phone || '');
        data.append('contact-fax', formDataValues.contact_fax || '');
        data.append('alternative_email_ischecked', formDataValues.alternative_email_ischecked || '');
        data.append('alternative_email', formDataValues.alternative_email || '');
        data.append('quickbooksclassname', formDataValues.quickbooks_classname || '');

        // Facility address
        data.append('facility_address_name', formDataValues.facility_address_name || '');
        data.append('facility_name', formDataValues.facility_name || '');
        data.append('facility_street_address', formDataValues.facility_street_address || '');
        data.append('facility_city', formDataValues.facility_city || '');
        data.append('facility_state', formDataValues.facility_state || '');
        data.append('facility_zip', formDataValues.facility_zip || '');
        data.append('facility_country', formDataValues.facility_country || '');

        // Bill To
        data.append('billto_address_name', formDataValues.billto_address_name || '');
        data.append('billto_name', formDataValues.billto_name || '');
        data.append('billto_street_address', formDataValues.billto_street_address || '');
        data.append('billto_city', formDataValues.billto_city || '');
        data.append('billto_state', formDataValues.billto_state || '');
        data.append('billto_zip', formDataValues.billto_zip || '');
        data.append('billto_country', formDataValues.billto_country || '');

        // Ship To
        data.append('shipto_address_name', formDataValues.shipto_address_name || '');
        data.append('shipto_name', formDataValues.shipto_name || '');
        data.append('shipto_street_address', formDataValues.shipto_street_address || '');
        data.append('shipto_city', formDataValues.shipto_city || '');
        data.append('shipto_state', formDataValues.shipto_state || '');
        data.append('shipto_zip', formDataValues.shipto_zip || '');
        data.append('shipto_country', formDataValues.shipto_country || '');

        // Additional
        data.append('group', formDataValues.group || '');
        data.append('is_price_locked', formDataValues.is_price_locked || '0');
        // formData.append('facility_pricing_group', formDataValues.facility_pricing_group || '0');
        // formData.append('price_list', formDataValues.price_list || '0');

        try {
            const response = await apiRequest({
                url: settingsConfig.saveFacility,
                method: 'POST',
                token,
                data: data,
            });

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message);
                // fetchMyFacilities()
                return response
            } else {
                toast.error(response?.message)
            }

        } catch (error) {
            toast.error('Failed to save facility');
            console.error('Error saving facility:', error);
        }

        setLoading(false);
    };


    const fetchFilteredMyFacilities = async (qbClassID = null) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('qb_Class_id', qbClassID || '')

            const config = {
                url: settingsConfig.getMyFacilitiesByQbClass,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }

            const response = await apiRequest(config)
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredMyFacilities(response.data)
                toast.success(response?.data?.message)
                return response

            }
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const reportLocationClosed = async (facility) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('close_facility_number', facility.number)
            formData.append('close_facility_name', facility.name)

            const response = await apiRequest({
                url: settingsConfig.closedLocationRepor,
                method: 'POST',
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || '')
                return response
            } else {
                toast.error(response.message || 'Error ')
            }
        } catch (err) {
            console.error('Error reporting location closed: ', err)
        } finally {
            setLoading(false)
        }
    }

    const getEditFacility = async (facilityNumber) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('facility_number', facilityNumber)

            const response = await apiRequest({
                url: settingsConfig.getFacility,
                method: 'POST',
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // toast.success(response.message || '')
                return response
            } else {
                toast.error(response.message || 'Error ')
            }
        } catch (err) {

        } finally {
            setLoading(false)
        }
    }

    const editFacility = async (formDataValues) => {
        setLoading(true);

        const data = new FormData();

        data.append('edit_facility_number', formDataValues.customer_number || '');
        data.append('edit_customer_name', formDataValues.customer_name || '');
        data.append('edit_contact_name', formDataValues.contact_name || '');
        data.append('edit_contact_email', formDataValues.contact_email || '');
        data.append('edit_contact_phone', formDataValues.contact_phone || '');
        data.append('edit_contact_fax', formDataValues.contact_fax || '');
        data.append('alternative_email', formDataValues.alternative_email || '');
        data.append('edit_quickbooksclassname', formDataValues.quickbooks_classname || '');

        // Facility Address
        data.append('facility_address_name', formDataValues.facility_address_name || '');
        data.append('edit_facility_name', formDataValues.facility_name || '');
        data.append('edit_facility_street_address', formDataValues.facility_street_address || '');
        data.append('edit_facility_city', formDataValues.facility_city || '');
        data.append('edit_facility_state', formDataValues.facility_state || '');
        data.append('edit_facility_zip', formDataValues.facility_zip || '');
        data.append('edit_facility_country', formDataValues.facility_country || '');

        // Bill To
        data.append('billto_address_name', formDataValues.billto_address_name || '');
        data.append('edit_billto_name', formDataValues.billto_name || '');
        data.append('edit_billto_street_address', formDataValues.billto_street_address || '');
        data.append('edit_billto_city', formDataValues.billto_city || '');
        data.append('edit_billto_state', formDataValues.billto_state || '');
        data.append('edit_billto_zip', formDataValues.billto_zip || '');
        data.append('edit_billto_country', formDataValues.billto_country || '');

        // Ship To
        data.append('shipto_address_name', formDataValues.shipto_address_name || '');
        data.append('edit_shipto_name', formDataValues.shipto_name || '');
        data.append('edit_shipto_street_address', formDataValues.shipto_street_address || '');
        data.append('edit_shipto_city', formDataValues.shipto_city || '');
        data.append('edit_shipto_state', formDataValues.shipto_state || '');
        data.append('edit_shipto_zip', formDataValues.shipto_zip || '');
        data.append('edit_shipto_country', formDataValues.shipto_country || '');

        data.append('edit_group', formDataValues.group || '');
        data.append('facility_pricing_group', formDataValues.facility_pricing_group || '');
        data.append('is_price_locked', formDataValues.is_price_locked || '0');
        data.append('alternative_email_ischecked', formDataValues.alternative_email_ischecked || '');
        data.append('price_list', formDataValues.price_list || '');


        try {
            const response = await apiRequest({
                url: settingsConfig.updateFacility,
                method: 'PUT',
                token,
                data: data,
            });

            if (response.messageCode === 200 || response.messageType === 'success') {
                toast.success(response.message || 'Facility updated successfully');
                fetchMyFacilities();
            } else {
                toast.error(response.message || 'Failed to update facility');
            }
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                return response;
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error editing facility:', error);
            toast.error('Error editing facility');
        } finally {
            setLoading(false);
        }
    };

    const lockUnlockFacilityPricing = async (isPriceLocked, facilityName) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('is_price_locked', isPriceLocked)
            formData.append('facility_name', facilityName)

            const response = await apiRequest({
                url: settingsConfig.lockUnlockPricing,
                method: 'POST',
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || '')
                return response
            } else {
                toast.error(response.message || 'Error ')
            }
        } catch (err) {

        } finally {
            setLoading(false)
        }
    }

    const getFacilityAddress = async (facilityNumber) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('customer_number', facilityNumber)

            const response = await apiRequest({
                url: settingsConfig.getFacilityAddress,
                method: 'POST',
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                // toast.success(response.message || '')
                return response
            } else {
                toast.error(response.message || 'Error ')
            }
        } catch (err) {

        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredContractRegionalFacilities = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getContractRegionalFacilities,
                method: 'GET',
                token
            })
            setmyFacilities(response.data)

        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredContractRegionalMyFacilities = async (qbClassID = null) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('state_name', qbClassID || '')

            const config = {
                url: settingsConfig.getContractRegionalFacilities,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }

            const response = await apiRequest(config)
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredMyFacilities(response.data)
                toast.success(response?.message)
                return response

            }
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchContractNationalFacilities = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getContractNationalFacilities,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setmyFacilities(response.data)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredContractNationalMyFacilities = async (qbClassID = null) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('states', qbClassID || '')

            const config = {
                url: settingsConfig.getContractNationalFacilities,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }

            const response = await apiRequest(config)
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredMyFacilities(response.data)
                toast.success(response?.message)
                return response

            }
        } catch (error) {
            console.error('Error fetching myFacilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const values = {
        myFacilities,
        loading,
        filteredMyFacilities,
        fetchMyFacilities,
        saveFacility,
        fetchFilteredMyFacilities,
        reportLocationClosed,
        getEditFacility,
        editFacility,
        lockUnlockFacilityPricing,
        getFacilityAddress,
        fetchFilteredContractRegionalFacilities,
        fetchFilteredContractRegionalMyFacilities,
        fetchContractNationalFacilities,
        fetchFilteredContractNationalMyFacilities,
        setLoading
    }

    return <MyFacilitiesContext.Provider value={values}>{children}</MyFacilitiesContext.Provider>
}

export { MyFacilitiesContext, MyFacilitiesProvider }
