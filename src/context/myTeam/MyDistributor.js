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
    myDistributors: [],
    loading: true,
    filteredMyDistributors: [],
    fetchMyDistributors: () => Promise.resolve(),
    deleteDistributor: () => Promise.resolve(),
    fetchFilteredMyDistributors: () => Promise.resolve(),
    setLoading: () => Boolean
}

const MyDistributorContext = createContext(defaultProvider)

const MyDistributorProvider = ({ children }) => {
    const [myDistributors, setMydistributors] = useState(null)
    const [filteredMyDistributors, setFilteredMydistributors] = useState(null)
    const [loading, setLoading] = useState(false)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchMyDistributors = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getMyDistributors,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setMydistributors(response?.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching mydistributors:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFilteredMyDistributors = async (location_group = null) => {
        setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('location_group', location_group || '')

            const config = {
                url: settingsConfig.getMyDistributors,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }

            const response = await apiRequest(config)

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setFilteredMydistributors(response.data)
                toast.success(response?.message)
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching mydistributors:', error)
        } finally {
            setLoading(false)
        }
    }



    const deleteDistributor = async (distributor) => {
        // setLoading(true)
        try {
            const formData = new URLSearchParams()
            formData.append('del_distributor_name', `${distributor?.first_name || ''} ${distributor?.last_name || ''}`.trim())
            formData.append('del_distributor_username', distributor.username)
            formData.append('del_distributor_email', distributor.email)

            const response = await apiRequest({
                url: settingsConfig.deleteDistributor,
                method: 'DELETE',
                data: formData,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Distributor deleted successfully')
                return response
            } else {
                toast.error(response.message || 'Error deleting distributor')
            }
        } catch (err) {
            // toast.error(err.response.message || 'Error deleting distributor')
            // console.log('Error deleting distributor: ', err)
        }
        finally {
            setLoading(false)
        }
    }


    const values = {
        myDistributors,
        loading,
        filteredMyDistributors,
        fetchMyDistributors,
        fetchFilteredMyDistributors,
        deleteDistributor,
        setLoading
    }

    return <MyDistributorContext.Provider value={values}>{children}</MyDistributorContext.Provider>
}

export { MyDistributorContext, MyDistributorProvider }
