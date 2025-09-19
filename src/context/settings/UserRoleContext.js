// ** React Imports
import { createContext, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'

// ** Defaults
const defaultProvider = {
    loading: false,
    roles: [],
    roleMenu: [],
    fetchRoles: () => Promise.resolve(),
    fetchRoleMenu: () => Promise.resolve(),
    saveRole: () => Promise.resolve(),
    getRoleMenuDetails: () => Promise.resolve(),
    updateRole: () => Promise.resolve(),
    setLoading: () => { }
}

const UserRoleContext = createContext(defaultProvider)

const UserRoleProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [roles, setRoles] = useState([])
    const [roleMenu, setRoleMenu] = useState([])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchRoles = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getRoles,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setRoles(response || [])
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching roles:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch roles')
        } finally {
            setLoading(false)
        }
    }

    const fetchRoleMenu = async () => {
        setLoading(true)
        try {
            const response = await apiRequest({
                url: settingsConfig.getRoleMenu,
                method: 'GET',
                token
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setRoleMenu(response || [])
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            console.error('Error fetching role menu:', error)
            toast.error(error?.response?.data?.message || 'Failed to fetch role menu')
        } finally {
            setLoading(false)
        }
    }

    const saveRole = async ({ roleName, description, accessibility }) => {
        setLoading(true)
        try {
            const body = new URLSearchParams()
            body.append('roleName', roleName)
            body.append('description', description)
            body.append('role_accessibility', JSON.stringify(accessibility))

            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateRole,
                method: 'POST',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'Role saved successfully')
                fetchRoleMenu()
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            console.error('Error saving role:', error)
            // toast.error(error?.response?.data?.message || 'Failed to save role')
        } finally {
            setLoading(false)
        }
    }

    const getRoleMenuDetails = async (roleId) => {
        console.log('getRoleMenuDetails', roleId)
        setLoading(true)
        try {
            const body = new URLSearchParams()
            body.append('roleID', String(roleId))
            const response = await apiRequest({
                url: settingsConfig.getRoleMenu,
                method: 'POST',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }

            })

            return response
        } catch (error) {
            console.error('Error fetching role menu details:', error)
            // toast.error(error?.response?.data?.message || 'Failed to fetch role menu details')
        } finally {
            setLoading(false)
        }
    }

    const updateRole = async ({ roleID, roleName, description, accessibility }) => {
        console.log('updateRole', roleID, roleName, description, accessibility)
        setLoading(true)
        try {
            const body = new URLSearchParams()
            body.append('roleID', roleID)
            body.append('roleName', roleName)
            body.append('description', description)
            body.append('role_accessibility', JSON.stringify(accessibility))

            const response = await apiRequest({
                url: settingsConfig.saveAndUpdateRole,
                method: 'PUT',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            })
            toast.success(response?.message || 'Role saved successfully')
            fetchRoleMenu()
            return response
        } catch (error) {
            console.error('Error saving role:', error)
            // toast.error(error?.response?.data?.message || 'Failed to save role')
        } finally {
            setLoading(false)
        }
    }



    const values = {
        loading,
        roles,
        roleMenu,
        fetchRoles,
        fetchRoleMenu,
        saveRole,
        getRoleMenuDetails,
        updateRole,
        setLoading
    }

    return <UserRoleContext.Provider value={values}>{children}</UserRoleContext.Provider>
}

export { UserRoleContext, UserRoleProvider }
