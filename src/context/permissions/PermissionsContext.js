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
    loading: false,
    widgetPermissions: [],
    fetchWidgetPermissions: () => { },
    setLoading: () => Boolean
}

const PermissionsContext = createContext(defaultProvider)

const PermissionsProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [widgetPermissions, setWidgetPermissions] = useState(null)

    const router = useRouter()
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    const userDetails = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData')) : null

    const customMenuAccessibility = userDetails?.custom_menu_accessibility || []
    const userId = userDetails?.email
    const userRoleId = userDetails?.my_role_id

    const fetchWidgetPermissions = async (
        foMainMenuID = 1,
        foMainMenuItemsID = 0
    ) => {
        setLoading(true)
        try {
            const hasCustomMenuAccess =
                customMenuAccessibility.length > 0;

            const queryParams = new URLSearchParams({
                foMainMenuID,
                foMainMenuItemsID
            });

            if (hasCustomMenuAccess) {
                queryParams.append('userID', userId);
            } else {
                queryParams.append('roleID', userRoleId);
            }

            const apiUrl = hasCustomMenuAccess
                ? settingsConfig.getUserRolePermissions
                : settingsConfig.widgetPermissions;

            const response = await apiRequest({
                url: `${apiUrl}?${queryParams.toString()}`,

                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setWidgetPermissions(response?.data?.permissions_widgets || [])
            } else { }
            return response

        } catch (error) {
            console.error('Error fetching widget permissions:', error)
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        fetchWidgetPermissions,
        widgetPermissions,
        setLoading,
    }

    return <PermissionsContext.Provider value={values}>{children}</PermissionsContext.Provider>
}

export { PermissionsContext, PermissionsProvider }
