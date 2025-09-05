// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    trayMinders: [],
    filterdTrayMinders: [],
    fetchTrayMinders: () => Promise.resolve(),
    fetchTrayMindersWithLocation: () => Promise.resolve(),
    clearFilteredTrayMinders: () => Promise.resolve(),
    fetchTrayMinderInfoBySerial: () => Promise.resolve(),
    saveTrayMinderImage: () => Promise.resolve(),
    saveTrayMinderNotesBySerial: () => Promise.resolve(),
    deleteTrayMinderNotesByTray: () => Promise.resolve(),
    deleteTrayMinderImageByTray: () => Promise.resolve(),
    setLoading: () => { }
}

const TrayMinderContext = createContext(defaultProvider)

const TrayMinderProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [trayMinders, setTrayMinders] = useState([])
    const [filterdTrayMinders, setFilteredTrayMinders] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchTrayMinders = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.trayMinderList,
                method: 'GET',
                token
            })

            setTrayMinders(response?.data || [])
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.message || 'Failed to fetch tray minders')
        } finally {
            setLoading(false)
        }
    }


    const fetchTrayMindersWithLocation = async (locationId, locationName) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.trayMinderList,
                method: 'POST',
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                data: new URLSearchParams({
                    lg_id: locationId,
                    lg_name: locationName
                }).toString()
            })

            setFilteredTrayMinders(response || [])
            return response
        } catch (error) {
            console.error('Error fetching tray minders:', error)
            toast.error(error?.response?.data?.message)
        } finally {
            setLoading(false)
        }
    }

    const clearFilteredTrayMinders = () => {
        setFilteredTrayMinders([]);
    }

    const fetchTrayMinderInfoBySerial = async (data) => {
        setLoading(true)

        try {
            const params = new URLSearchParams({
                serial_number: data.serial_number,
                description: data.description,
                // location_group: JSON.stringify(locationGroup)
            })

            const response = await apiRequest({
                url: `${settingsConfig.trayMinderSerialDetails}?${params.toString()}`,
                method: 'GET',
                token
            })

            return response
        } catch (error) {
            console.error('Error fetching tray minder by serial:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch serial tray minder')
        } finally {
            setLoading(false)
        }
    }

    const saveTrayMinderImage = async (data) => {
        console.log(data)
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('serial_num', data.serial_number)
            formData.append('serial_image', data.image)

            const response = await apiRequest({
                url: settingsConfig.saveTrayMinderImage,
                method: 'POST',
                token,
                data: formData,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Image added successfully')
                return response
            }


        } catch (err) {
            toast.error(err?.response?.message || 'Failed to save tray minder image')
        } finally {
            setLoading(false)
        }
    }


    const saveTrayMinderNotesBySerial = async (data) => {
        setLoading(true)

        try {
            const params = new URLSearchParams({
                serial_number: data.serial_number,
                trayNote: data.note,
            })

            const response = await apiRequest({
                url: `${settingsConfig.saveTrayMinderNote}?${params.toString()}`,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Notes added successfully')
                return response
            }
        } catch (error) {
            console.error('Error :', error)
            toast.error(error?.response?.message || 'Failed to save tray minder notes')
        } finally {
            setLoading(false)
        }
    }



    const deleteTrayMinderNotesByTray = async (data) => {
        setLoading(true)

        try {
            const params = new URLSearchParams({
                tray_id: data.trayMinderId,
                note_id: data.noteId,
            })

            const response = await apiRequest({
                url: `${settingsConfig.deleteTrayMinderNote}?${params.toString()}`,
                method: 'DELETE',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Notes deleted successfully')
                return response
            }
        } catch (error) {
            console.error('Error :', error)
            toast.error(error?.response?.message || 'Failed to delete tray minder notes')
        } finally {
            setLoading(false)
        }
    }


    const deleteTrayMinderImageByTray = async (data) => {
        setLoading(true)

        try {
            const params = new URLSearchParams({
                serial_id: data.serialNumber,
                image_id: data.imageId,
            })

            const response = await apiRequest({
                url: `${settingsConfig.deleteTrayMinderImage}?${params.toString()}`,
                method: 'DELETE',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response.message || 'Image deleted successfully')
                return response
            }
        } catch (error) {
            console.error('Error :', error)
            toast.error(error?.response?.message || 'Failed to delete tray minder image')
        } finally {
            setLoading(false)
        }
    }



    const values = {
        loading,
        trayMinders,
        filterdTrayMinders,
        fetchTrayMinders,
        fetchTrayMindersWithLocation,
        clearFilteredTrayMinders,
        fetchTrayMinderInfoBySerial,
        saveTrayMinderImage,
        saveTrayMinderNotesBySerial,
        deleteTrayMinderNotesByTray,
        deleteTrayMinderImageByTray,
        setLoading
    }

    return <TrayMinderContext.Provider value={values}>{children}</TrayMinderContext.Provider>
}

export { TrayMinderContext, TrayMinderProvider }
