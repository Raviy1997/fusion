// src/context/settings/PricingRuleContext.js
import { createContext, useState } from 'react'
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import { toast } from 'react-hot-toast'

export const PricingRuleContext = createContext({})

export const PricingRuleProvider = ({ children }) => {
    const [priceTypes, setPriceTypes] = useState([])
    const [facilities, setFacilities] = useState([])
    const [loading, setLoading]       = useState(false)
 
    const _token = () => localStorage.getItem('accessToken')

    const _triggerDownload = (blob, filename) => {
        const url  = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href  = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
    }

    //price type CRUD 
    const fetchPriceTypes = async () => {
        setLoading(true)
        try {
            const res = await apiRequest({ url: settingsConfig.foPriceTypeList, method: 'GET' })
            if (res?.data?.price_types) setPriceTypes(res.data.price_types)
        } catch (e) {
            console.error('fetchPriceTypes:', e)
        } finally {
            setLoading(false)
        }
    }

    const fetchFacilities = async () => {
        try {
            const res = await apiRequest({ url: settingsConfig.foFacilitiesList, method: 'GET' })
            if (res?.data?.facilities) setFacilities(res.data.facilities)
        } catch (e) {
            console.error('fetchFacilities:', e)
        }
    }

    const getPriceTypeDetail = async (id) => {
        try {
            const res = await apiRequest({ url: settingsConfig.getFoPriceTypeDetail(id), method: 'GET' })
            return res?.data
        } catch (e) {
            console.error('getPriceTypeDetail:', e)
            return null
        }
    }

    const createPriceType = async (name) => {
        try {
            const res = await apiRequest({
                url: settingsConfig.createFoPriceType, method: 'POST',
                data: { name }
            })
            return res?.data
        } catch (e) {
            console.error('createPriceType:', e)
            return null
        }
    }

    const renamePriceType = async (id, name) => {
        try {
            const res = await apiRequest({
                url: settingsConfig.renameFoPriceType(id), method: 'PATCH',
                data: { name }
            })
            return res?.data
        } catch (e) {
            console.error('renamePriceType:', e)
            return null
        }
    }

    const assignFacilities = async (priceTypeId, facilityIds) => {
        try {
            const res = await apiRequest({
                url: settingsConfig.assignFacilitiesToPriceType(priceTypeId), method: 'POST',
                data: { facility_ids: facilityIds }
            })
            return res?.data
        } catch (e) {
            console.error('assignFacilities:', e)
            return null
        }
    }

    const setFacilityPriceType = async (facilityId, priceTypeId) => {
        try {
            const res = await apiRequest({
                url: settingsConfig.getFoFacilityPriceType(facilityId), method: 'POST',
                data: { price_type_id: priceTypeId }
            })
            return res?.data
        } catch (e) {
            console.error('setFacilityPriceType:', e)
            return null
        }
    }

    const lockFacilityPricing = async (facilityId, isPriceLocked) => {
        setLoading(true)
        try {
            const res = await apiRequest({
                url: settingsConfig.foLockFacilityPricing(facilityId), method: 'POST',
                data: { is_price_locked: isPriceLocked ? 1 : 0 }
            })
            if (res?.messageType === 'success') {
                toast.success(isPriceLocked ? 'Pricing locked' : 'Pricing unlocked')
            } else {
                toast.error(res?.message || 'Failed to update lock status')
            }
            return res
        } catch (e) {
            console.error('lockFacilityPricing:', e)
            toast.error('Failed to update lock status')
            throw e
        } finally {
            setLoading(false)
        }
    }

    //downloads 
    const _apiBase = process.env.NEXT_PUBLIC_API_URL || ''

    /**
     * Download price list for a specific facility.
     * Looks up the facility's assigned price type, then uses FoPriceTypeDownload. Falls back to List pricing if no price type is assigned.
     */
    const downloadPricing = async (fusionFacilityId, facilityName, priceTypeId = null) => {
        try {
            let downloadId = priceTypeId
            if (!downloadId) {
                const ptRes = await apiRequest({ url: settingsConfig.getFoFacilityPriceType(fusionFacilityId), method: 'GET' })
                downloadId = ptRes?.data?.assignment?.price_type_id
            }
            // Fall back to List price type if no assignment exists
            const listPriceType = priceTypes.find(p => p.name.toLowerCase() === 'list')
            downloadId = downloadId || listPriceType?.id

            if (!downloadId) {
                toast.error('Could not determine price type for download')
                return
            }

            const res = await fetch(
                `${_apiBase}/fo-price-types/${downloadId}/download/?label=${encodeURIComponent(facilityName || 'Selected Price Type')}`,
                { headers: { Authorization: `Bearer ${_token()}` } }
            )
            if (!res.ok) throw new Error(`Server returned ${res.status}`)
            const blob = await res.blob()
            const safe = (facilityName || 'facility').replace(/[^a-zA-Z0-9]/g, '_')
            _triggerDownload(blob, `PriceList_${safe}.xlsx`)
        } catch (e) {
            console.error('downloadPricing:', e)
            toast.error('Download failed')
        }
    }

    /**
     * Finds the price type matching the group name, then uses FoPriceTypeDownload.
     */
    const downloadGroupPricing = async (groupId, groupName) => {
        try {
            const pt = priceTypes.find(p => p.name === groupName)
            if (!pt) {
                toast.error('No price type found for this group')
                return
            }
            const res = await fetch(
                `${_apiBase}/fo-price-types/${pt.id}/download/?label=${encodeURIComponent(groupName || 'Selected Price Type')}`,
                { headers: { Authorization: `Bearer ${_token()}` } }
            )
            if (!res.ok) throw new Error(`Server returned ${res.status}`)
            const blob = await res.blob()
            const safe = (groupName || 'group').replace(/[^a-zA-Z0-9]/g, '_')
            _triggerDownload(blob, `PriceList_${safe}.xlsx`)
        } catch (e) {
            console.error('downloadGroupPricing:', e)
            toast.error('Download failed')
        }
    }

    /**
     * Uses FoPriceTypeDownload GET /fo-price-types/<id>/download/
     */
    const downloadPriceTypeTemplate = async (priceTypeId, priceTypeName) => {
        try {
            const res = await fetch(
                `${_apiBase}/fo-price-types/${priceTypeId}/download/?label=${encodeURIComponent(priceTypeName || 'Selected Price Type')}`,
                { headers: { Authorization: `Bearer ${_token()}` } }
            )
            if (!res.ok) throw new Error(`Server returned ${res.status}`)
            const blob = await res.blob()
            const safe = (priceTypeName || 'pricetype').replace(/[^a-zA-Z0-9]/g, '_')
            _triggerDownload(blob, `PriceType_${safe}.xlsx`)
        } catch (e) {
            console.error('downloadPriceTypeTemplate:', e)
            toast.error('Download failed')
        }
    }

    //uploads 

    const _uploadFile = async (file, mode, id) => {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || ''
        const formData = new FormData()
        formData.append('file', file)
        formData.append('mode', mode)
        formData.append('id',   id)
        const res = await fetch(`${apiBase}${settingsConfig.foUploadPricing}`, {
            method:  'POST',
            headers: { Authorization: `Bearer ${_token()}` },
            body:    formData,
        })
        return res.json()
    }

    /**
     * Upload an updated price list for a facility.
     */
    const uploadPricing = async (fusionFacilityId, file) => {
        try {
            const json = await _uploadFile(file, 'facility', fusionFacilityId)
            if (json?.messageCode === 200) {
                toast.success('Pricing updated successfully')
            } else {
                toast.error(json?.message || 'Upload failed')
            }
            return json
        } catch (e) {
            console.error('uploadPricing:', e)
            toast.error('Upload failed')
            return null
        }
    }

    /**
     * Upload an updated price list for a hospital group.
     */
    const uploadGroupPricing = async (file, groupId) => {
        try {
            const json = await _uploadFile(file, 'hospital_group', groupId)
            if (json?.messageCode === 200) {
                toast.success('Group pricing updated successfully')
            } else {
                toast.error(json?.message || 'Upload failed')
            }
            return json
        } catch (e) {
            console.error('uploadGroupPricing:', e)
            toast.error('Upload failed')
            return null
        }
    }

    /**
     * Upload an updated price type template Price Types tab.
     */
    const uploadPriceTypeTemplate = async (file, priceTypeId) => {
        try {
            const json = await _uploadFile(file, 'price_type', priceTypeId)
            if (json?.messageCode === 200) {
                toast.success('Price type updated successfully')
            } else {
                toast.error(json?.message || 'Upload failed')
            }
            return json
        } catch (e) {
            console.error('uploadPriceTypeTemplate:', e)
            toast.error('Upload failed')
            return null
        }
    }

    const syncFacilityPricing = async (fusionFacilityId) => {
        try {
            const res = await apiRequest({
                url: settingsConfig.foSyncFacilityPricing,
                method: 'POST',
                data: { fusion_facility_id: fusionFacilityId }
            })
            return res
        } catch (e) {
            console.error('syncFacilityPricing:', e)
            return null
        }
    }



    //context value 
    const values = {
        priceTypes,
        facilities,
        loading,
        // crud
        fetchPriceTypes,
        fetchFacilities,
        getPriceTypeDetail,
        createPriceType,
        renamePriceType,
        assignFacilities,
        setFacilityPriceType,
        lockFacilityPricing,
        syncFacilityPricing,
        // Downloads
        downloadPricing,
        downloadGroupPricing,
        downloadPriceTypeTemplate,
        // Uploads
        uploadPricing,
        uploadGroupPricing,
        uploadPriceTypeTemplate,
    }

    return (
        <PricingRuleContext.Provider value={values}>
            {children}
        </PricingRuleContext.Provider>
    )
}
