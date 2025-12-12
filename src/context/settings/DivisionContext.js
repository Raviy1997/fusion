// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    divisions: [],
    fetchDivisions: () => Promise.resolve(),
    addDivision: () => Promise.resolve(),
    updateDivision: () => Promise.resolve(),
    deleteDivision: () => Promise.resolve(),
    setLoading: () => { }
}

const DivisionContext = createContext(defaultProvider)

const DivisionProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])
    const [divisions, setDivisions] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchDivisions = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getDivision,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setDivisions(response || [])
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const addDivision = async (payload) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('division_name', payload.name);

        try {
            const response = await apiRequest({
                url: settingsConfig.getDivision,
                method: 'POST',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchDivisions()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error adding division:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const updateDivision = async (payload) => {
        setLoading(true)

        const formBody = new URLSearchParams()
        formBody.append('division_id', payload.divisionID)
        formBody.append('division_name', payload.divisionName)

        try {
            const response = await apiRequest({
                url: settingsConfig.getDivision,
                method: 'PUT',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchDivisions()
            }
            else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error adding division:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const deleteDivision = async (id) => {
        setLoading(true)
        const formBody = new URLSearchParams();
        formBody.append('division_id', id);


        try {
            const response = await apiRequest({
                url: settingsConfig.getDivision,
                method: 'DELETE',
                token,
                data: formBody,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                fetchDivisions()
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error deleting division:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }


    const values = {
        loading,
        divisions,
        fetchDivisions,
        addDivision,
        updateDivision,
        deleteDivision,
        setLoading
    }

    return <DivisionContext.Provider value={values}>{children}</DivisionContext.Provider>
}

export { DivisionContext, DivisionProvider }
