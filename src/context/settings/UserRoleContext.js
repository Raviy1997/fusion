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
    getWidgetPermissions: () => Promise.resolve(),
    saveRolePagePermissions: () => Promise.resolve(),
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

    const saveRole = async ({ roleName, description, accessibility, general_accesibility }) => {
        setLoading(true)
        try {
            const body = new URLSearchParams()
            body.append('roleName', roleName)
            body.append('description', description)
            body.append('role_accessibility', JSON.stringify(accessibility))
            body.append('default_general_accesibility', JSON.stringify(general_accesibility))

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
    const getWidgetPermissions = async (mainId, itemId = 0, roleId = 0) => {
        try {
            const response = await apiRequest({
                url: `${settingsConfig.widgetPermissions}?foMainMenuID=${mainId}&foMainMenuItemsID=${itemId}&roleID=${roleId}`,
                method: 'GET',
                token
            });

            return response?.data || [];
        } catch (error) {
            console.error('Error fetching widget permissions:', error);
            toast.error(error?.response?.data?.message || 'Failed to fetch permissions');
            return [];
        }
    };
    const getRoleMenuDetails = async (roleId) => {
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
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                return response
            } else { }
        } catch (error) {
            console.error('Error fetching role menu details:', error)
            // toast.error(error?.response?.data?.message || 'Failed to fetch role menu details')
        } finally {
            setLoading(false)
        }
    }
    const saveRolePagePermissions = async ({ roleID, widgetPermissions }) => {
        setLoading(true);

        try {
            const body = new URLSearchParams();
            body.append('roleID', roleID);
            body.append('widget_permissions', JSON.stringify(widgetPermissions));

            const response = await apiRequest({
                url: settingsConfig.widgetPermissions,
                method: 'POST',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success("Permissions saved successfully")
            }

            return response;
        } catch (error) {
            console.error('Error saving widget permissions:', error);
            toast.error(error?.response?.data?.message || 'Failed to save permissions');
        } finally {
            setLoading(false);
        }
    };
    const saveUncheckedPermissions = async ({ roleID, uncheckedPermissions }) => {
        try {
            const cleanedPermissions = Array.from(
                new Map(
                    uncheckedPermissions.map(i => [
                        `${i.foMainMenuID}_${i.foMainMenuItemsID}`,
                        i
                    ])
                ).values()
            );

            const body = new URLSearchParams();
            body.append('roleID', roleID);
            body.append('widget_permissions', JSON.stringify(cleanedPermissions));

            const response = await apiRequest({
                url: 'https://dev-myaccount-api.fusionorthopedics.com/role-page-permissions/',
                method: 'DELETE',
                token,
                data: body,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            console.log("FINAL API DATA:", cleanedPermissions);

            return response;
        } catch (error) {
            console.error(error);
        }
    };
    const updateRole = async ({ roleID, roleName, description, accessibility, general_accesibility }) => {
        setLoading(true)
        try {
            const body = new URLSearchParams()
            body.append('roleID', roleID)
            body.append('roleName', roleName)
            body.append('description', description)
            body.append('role_accessibility', JSON.stringify(accessibility))
            body.append('default_general_accesibility', JSON.stringify(general_accesibility))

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
        saveRolePagePermissions,
        saveUncheckedPermissions,
        getWidgetPermissions,
        updateRole,
        setLoading
    }

    return <UserRoleContext.Provider value={values}>{children}</UserRoleContext.Provider>
}

export { UserRoleContext, UserRoleProvider }
