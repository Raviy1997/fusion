// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast';

// ** Defaults
const defaultProvider = {
    hospitalGroups: [],
    loading: true,
    fetchHospitalGroups: () => { },
    createHospitalGroup: () => Promise.resolve(),
    updateHospitalGroup: () => Promise.resolve(),
    uploadPricingRule: () => Promise.resolve(),
    deleteHospitalGroup: () => Promise.resolve(),
    setLoading: () => Boolean
}

const HospitalGroupContext = createContext(defaultProvider)

const HospitalGroupProvider = ({ children }) => {
    const [hospitalGroups, setHospitalGroups] = useState([])
    const [loading, setLoading] = useState(false)

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchHospitalGroups = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getHospitalGroups,
                method: 'GET',
                token
            })
            setHospitalGroups(response.data)
        } catch (error) {
            console.error('Error fetching hospital groups:', error)
        }
        setLoading(false)
    }

    const createHospitalGroup = async (groupName) => {
        setLoading(true)

        try {
            const form = new FormData()
            form.append('group-name', groupName)

            const response = await apiRequest({
                url: settingsConfig.saveHospitalGroup,
                method: 'POST',
                token,
                data: form
            })
            toast.success(response.message)
            setLoading(false)

            return response
        } catch (error) {
            setLoading(false)
            toast.error(error.response?.data?.message)
            console.error('Error creating hospital group:', error)
            throw error
        }
    }

    const updateHospitalGroup = async ({ groupID, groupName }) => {
        setLoading(true)

        try {
            const form = new FormData()
            form.append('groupID', groupID)
            form.append('group-name', groupName)

            const response = await apiRequest({
                url: settingsConfig.saveHospitalGroup,
                method: 'PUT',
                token,
                data: form
            })
            toast.success(response.message)
            setLoading(false)

            return response
        } catch (error) {
            console.error('Error updating hospital group:', error)
            setLoading(false)

            toast.error(error.response?.data?.message)

            throw error
        }
    }

    const uploadPricingRule = async (file) => {
        setLoading(true)

        console.log(file.file, "file")
        try {
            const form = new FormData()
            form.append('price_list', file.file)

            const response = await apiRequest({
                url: settingsConfig.uploadPricingRule,
                method: 'POST',
                token,
                data: form
            })

            toast.success(response.message)
            setLoading(false)

            return response
        } catch (error) {
            console.error('Error uploading pricing rule:', error)
            setLoading(false)

            toast.error(error.response?.data?.message)
            throw error
        }
    }

    const deleteHospitalGroup = async (groupID) => {
        setLoading(true)
        try {
            const form = new FormData()
            form.append('groupID', groupID)

            const response = await apiRequest({
                url: settingsConfig.deleteHospitalGroup,
                method: 'DELETE',
                token,
                data: form
            })

            toast.success(response.message)
            fetchHospitalGroups()
            return response
        } catch (error) {
            console.error('Error deleting hospital group:', error)
            toast.error(error?.response?.data?.message || 'Failed to delete hospital group')
            throw error
        } finally {
            setLoading(false)
        }
    }



    const values = {
        hospitalGroups,
        loading,
        fetchHospitalGroups,
        createHospitalGroup,
        updateHospitalGroup,
        uploadPricingRule,
        deleteHospitalGroup,
        setLoading
    }

    return <HospitalGroupContext.Provider value={values}>{children}</HospitalGroupContext.Provider>
}

export { HospitalGroupContext, HospitalGroupProvider }
