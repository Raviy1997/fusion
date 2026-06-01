// ** React Imports
import { createContext, useContext, useEffect, useState } from 'react'

// ** Config
import { apiRequest } from 'src/store/apiHelper'
import { cancelAllRequests } from 'src/store/apiHelper/apiClient'
import settingsConfig from 'src/configs/settings'
import toast from 'react-hot-toast'
import { fetchUserProfile, loginAndFetchProfile } from '../authentication/utils/authHelpers'
import { AuthContext } from '../authentication/AuthContext'
import { useAuth } from 'src/hooks/authentication/useAuth'
import { useRouter } from 'next/router'
import authConfig from 'src/configs/auth'


// ** Defaults
const defaultProvider = {
    loading: false,
    usersForApproval: [],
    approvedUsers: [],
    isImpersonating: false,
    previousUserData: null,
    user: null,
    userDetails: null,
    revertImpersonation: () => Promise.resolve(),
    setUser: () => Promise.resolve(),
    fetchUsersForApproval: () => Promise.resolve(),
    submitUserApproval: () => Promise.resolve(),
    fetchApprovedUsers: () => Promise.resolve(),
    inviteUser: () => Promise.resolve(),
    resetPassword: () => Promise.resolve(),
    userAction: () => Promise.resolve(),
    loginAsUser: () => Promise.resolve(),
    logout: () => Promise.resolve(),
    updateUser: () => Promise.resolve(),
    fetchUserDetails: () => Promise.resolve(),
    logoutClear: () => Promise.resolve(),
    downloadUserActivityDetails: () => Promise.resolve(),
    exportAllUsers: () => Promise.resolve(),
    syncLocationGroups: () => Promise.resolve(),
    deleteUserCustomAccessibility: () => Promise.resolve(),
    setLoading: () => { }
}

const UsersContext = createContext(defaultProvider)

const UsersProvider = ({ children }) => {
    const getPermissionKey = (mainId, itemId = 0) => `${mainId}_${itemId}`
    const router = useRouter()
    const { user, setUser } = useAuth()
    const [permissionsOptions, setPermissionsOptions] = useState({})
    const [loadingPermissions, setLoadingPermissions] = useState({})
    const [loading, setLoading] = useState(false)
    const [usersForApproval, setUsersForApproval] = useState(false)
    const [approvedUsers, setApprovedUsers] = useState(false)
    const [userDetails, setUserDetails] = useState(false)

    const [isImpersonating, setIsImpersonating] = useState(false)
    const [previousUserData, setPreviousUserData] = useState(null)

    useEffect(() => {
        if (typeof window === 'undefined') return

        setIsImpersonating(localStorage.getItem('isImpersonating') === 'true')

        const prev = localStorage.getItem('previousUserData')
        if (prev) setPreviousUserData(JSON.parse(prev))
    }, [])

    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null

    const fetchUsersForApproval = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getUsersForApproval,
                method: 'GET',
                token
            })
            setUsersForApproval(response)
            setLoading(false)
            return response
        } catch (error) {
            setLoading(false)
            console.error('Error fetching users approval data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch users approval data')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const submitUserApproval = async (formData) => {
        setLoading(true)
        const payload = new FormData()
        for (const key in formData) {
            if (formData[key] !== undefined && formData[key] !== null) {
                payload.append(key, formData[key])
            }
        }

        try {
            const response = await apiRequest({
                url: settingsConfig.submiteUserApproval,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'User approval submitted successfully')
                // await fetchUsersForApproval();
                // await fetchApprovedUsers();
            } else { }
            return response
        } catch (error) {
            console.error('User approval submission error:', error)
            toast.error(error.response?.data?.message || 'Failed to submit user approval')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const fetchApprovedUsers = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.getApprovedUsers,
                method: 'GET',
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setApprovedUsers(response?.data)
            } else { }
            return response
        } catch (error) {
            console.error('Error fetching users data:', error)
            toast.error(error.response?.data?.message || 'Failed to fetch users data')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const inviteUser = async (formData) => {
        setLoading(true)
        const payload = new URLSearchParams()
        for (const key in formData) {
            if (formData[key] !== undefined && formData[key] !== null) {
                payload.append(key, formData[key])
            }
        }

        try {
            const response = await apiRequest({
                url: settingsConfig.inviteUser,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'User invited successfully')
            } else { toast.error(response?.message || 'Failed to invite user') }
            return response
        } catch (error) {
            console.error('User invitation error:', error)
            toast.error(error.response?.data?.message || 'Failed to invite user')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const resetPassword = async (username, password) => {
        setLoading(true)
        const payload = new URLSearchParams()
        payload.append('username', username)
        payload.append('password', password)

        try {
            const response = await apiRequest({
                url: settingsConfig.resetPassword,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'Password reset successfully')
            } else { }
            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'Password reset failed')
            throw error
        } finally {
            setLoading(false)
        }
    }
    const fetchRolePermissions = async (userID, mainId, itemId = 0) => {
        const key = getPermissionKey(mainId, itemId)

        if (permissionsOptions[key]) return

        setLoadingPermissions(prev => ({ ...prev, [key]: true }))

        try {
            const response = await apiRequest({
                url: `${settingsConfig.getUserRolePermissions}?userID=${userID}&foMainMenuID=${mainId}&foMainMenuItemsID=${itemId}`,
                method: 'GET',
                token
            })

            const data = response?.data?.permissions_widgets || []

            setPermissionsOptions(prev => ({
                ...prev,
                [key]: data
            }))

        } catch (error) {
            console.error("Permission fetch error", error)
        } finally {
            setLoadingPermissions(prev => ({ ...prev, [key]: false }))
        }
    }
    // const saveRolePermissions = async (userID, allPermissions) => {
    //     setLoading(true)

    //     try {
    //         const activePermissions = Object.values(allPermissions)
    //             .flat()
    //             .filter(item => item.isActive === 1)
    //             .map(item => ({
    //                 widgetID: item.widgetID,
    //                 widgetName: item.widgetName,
    //                 foMainMenuID: item.foMainMenuID,
    //                 foMainMenuItemsID: item.foMainMenuItemsID || 0,
    //                 pageName: item.pageName,
    //                 isActive: 1,
    //                 actionStatus: item.isActive === 1 ? 1 : 0
    //             }))

    //         const payload = new URLSearchParams()
    //         payload.append('userID', userID)
    //         payload.append('widget_permissions', JSON.stringify(activePermissions))

    //         const response = await apiRequest({
    //             url: settingsConfig.getUserRolePermissions,
    //             method: 'POST',
    //             data: payload,
    //             headers: {
    //                 'Content-Type': 'application/x-www-form-urlencoded'
    //             },
    //             token
    //         })
    //         toast.success("Permissions updated successfully")

    //         return response

    //     } catch (error) {
    //         console.error("Save permission error", error)
    //         toast.error("Failed to save permissions")
    //     } finally {
    //         setLoading(false)
    //     }
    // }
    const saveRolePermissions = async (userID, allPermissions) => {
        setLoading(true)

        try {
            const activeItems = Object.values(allPermissions)
                .flat()
                .filter(item => item.isActive === 1)

            const activePermissions = activeItems.map(item => ({
                widgetID: item.widgetID,
                widgetName: item.widgetName,
                foMainMenuID: item.foMainMenuID,
                foMainMenuItemsID: item.foMainMenuItemsID || 0,
                pageName: item.pageName,
                isActive: 1,
                actionStatus: activeItems.length === 1 ? 0 : 1
            }))

            const payload = new URLSearchParams()
            payload.append('userID', userID)
            payload.append('widget_permissions', JSON.stringify(activePermissions))

            const response = await apiRequest({
                url: settingsConfig.getUserRolePermissions,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                token
            })
            if (response?.messageCode === 200 && response?.messageType === "success") {
                toast.success(response?.message)
            }
            else {
                toast.error(response?.message)
            }
            return response

        } catch (error) {
            console.error("Save permission error", error)
            toast.error("Failed to save permissions")
        } finally {
            setLoading(false)
        }
    }
    const deleteUncheckedPermissions = async ({ userID, roleID, uncheckedPermissions }) => {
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
            body.append('userID', userID);
            body.append('roleID', roleID);
            body.append('widget_permissions', JSON.stringify(cleanedPermissions));

            const response = await apiRequest({
                url: settingsConfig.widgetPermissions,
                method: 'DELETE',
                data: body,
                token,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            console.log("DELETE USER PERMISSIONS:", cleanedPermissions);

            return response;
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete permissions");
        }
    };
    const userAction = async (username, action) => {
        setLoading(true)
        const payload = new URLSearchParams()
        payload.append('username', username)
        payload.append('action', action)

        try {
            const response = await apiRequest({
                url: settingsConfig.activeAndDeactivate,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'User status updated')
                fetchApprovedUsers()
            } else { }
            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'User action failed')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const loginAsUser = async (username) => {
        setLoading(true)

        const payload = new URLSearchParams()
        payload.append('username', username)

        try {
            const response = await apiRequest({
                url: settingsConfig.loginAsUser,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })

            const newToken = response?.data?.access_token


            const currentToken = localStorage.getItem('accessToken')
            const currentUserData = localStorage.getItem('userData')
            if (currentToken) localStorage.setItem('previousUserAccessToken', currentToken)
            if (currentUserData) localStorage.setItem('previousUserData', currentUserData)

            localStorage.setItem('accessToken', newToken)
            localStorage.setItem('isImpersonating', 'true')
            router.replace('/')
            const newUserData = await fetchUserProfile(newToken)
            localStorage.setItem('userData', JSON.stringify(newUserData))

            setUser(newUserData)
            setPreviousUserData(JSON.parse(currentUserData))
            setIsImpersonating(true)
            setLoading(false)

            window.location.reload()

            return response
        } catch (error) {
            setLoading(false)

            toast.error(error.response?.data?.message || 'Login as user failed')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const revertImpersonation = async () => {
        setLoading(true)
        await logoutClear()
        const prevToken = localStorage.getItem('previousUserAccessToken')

        const prevUserData = localStorage.getItem('previousUserData')
        let prevUserEmail = null

        if (prevUserData) {
            const parsedData = JSON.parse(prevUserData)
            prevUserEmail = parsedData?.useremail || null

        }


        if (!prevToken) return
        try {

            const restoredProfile = await loginAndFetchProfile(prevUserEmail, prevToken)
            localStorage.setItem('accessToken', restoredProfile?.login)
            localStorage.setItem('userData', JSON.stringify(restoredProfile?.profile))
            localStorage.removeItem('previousUserAccessToken')
            localStorage.removeItem('previousUserData')
            localStorage.removeItem('isImpersonating')

            setUser(restoredProfile)
            setPreviousUserData(null)
            setIsImpersonating(false)
        } catch (err) {
            toast.error('Failed to revert to original user')
            throw err
        } finally {
            setLoading(false)
        }

    }

    const logout = async () => {
        setLoading(true)
        const style = document.createElement('style');
        style.innerHTML = `* {cursor: wait !important;}`;
        style.setAttribute('data-cursor-style', 'true');
        document.head.appendChild(style);
        try {
            if (isImpersonating) {
                await revertImpersonation()

                const previousUserRoute = localStorage.getItem('previousUserRoute');

                if (previousUserRoute) {
                    router.replace(previousUserRoute).then(() => {
                        window.location.reload()
                    })
                    localStorage.removeItem('previousUserRoute');
                } else {
                    router.replace('/').then(() => {
                        window.location.reload()
                    })
                }
            } else {
                cancelAllRequests()
                await logoutClear()
                localStorage.removeItem('accessToken')
                localStorage.removeItem('userData')
                setUser(null)
                localStorage.clear()
                sessionStorage.clear()
                router.push('/login')
            }
        } catch (error) {
            console.error('Logout failed:', error)
        } finally {
            setLoading(false)
            const existing = document.querySelector('style[data-cursor-style]');
            if (existing) existing.remove();
        }
    }

    const updateUser = async (data) => {
        setLoading(true)

        const payload = new FormData()
        payload.append('email', data.email || '')
        payload.append('first_name', data.first_name || '')
        payload.append('last_name', data.last_name || '')
        payload.append('phone_number', data.phone_number || '')
        payload.append('talentLMS_password', data.talentLMS_password || '')
        payload.append('ssn', data.ssn || '0')
        payload.append('primary_address', data.primary_address || '')
        payload.append('city', data.city || '')
        payload.append('state', data.state || '')
        payload.append('zip', data.zip || '')
        payload.append('dist_or_salesrep', data.dist_or_salesrep || '')
        payload.append('legal_name', data.legal_name || '')
        payload.append('ship_radio', data.ship_radio || 'Yes')
        payload.append('primary_area', data.primary_area || '')
        payload.append('secondary_area', data.secondary_area || '')
        payload.append('primary_surgeons', data.primary_surgeons || '')
        payload.append('prospective_surgeons', data.prospective_surgeons || '')
        payload.append('ein', data.ein || '0')
        payload.append('job_title', data.job_title || '')
        payload.append('facility_name', data.facility_name || '')
        payload.append('facility_phone', data.facility_phone || '')
        payload.append('facility_street', data.facility_street || '')
        payload.append('facility_city', data.facility_city || '')
        payload.append('facility_state', data.facility_state || '')
        payload.append('facility_zip', data.facility_zip || '')
        payload.append('facility_country', data.facility_country || '')
        if (Array.isArray(data.facility_class_id)) {
            const ids = data.facility_class_id.map(item =>
                typeof item === 'object' ? item.id : item
            );
            payload.append('facility_class_id', JSON.stringify(ids));
        } else {
            const id = typeof data.facility_class_id === 'object'
                ? data.facility_class_id.id
                : data.facility_class_id;
            payload.append('facility_class_id', JSON.stringify([id]));
        }

        // payload.append('facility_name', JSON.stringify(data.facilityVisibility) || '')
        payload.append('myRegion', data.myRegion || '')
        payload.append('general_settings', JSON.stringify(data.general_settings || []))
        payload.append('ship_primary_address', data.shipping_address || '')
        payload.append('ship_city', data.shipping_city || '')
        payload.append('ship_state', data.shipping_state || '')
        payload.append('ship_zip', data.shipping_zip || '')
        payload.append('items', JSON.stringify(data.items || null))
        payload.append('custom_doctor', data.custom_doctor || '')
        payload.append('userID', data.userID || '')
        payload.append('product_categories', JSON.stringify(data.productCategories || []))
        payload.append('user_na_regions', data.nationalAccountsRegions || [])
        payload.append('file', data.w9_file || null)
        payload.append('my_role_id', data.my_role_id || null)
        const divisionIds = Array.isArray(data.divisions)
            ? data.divisions.map(item => (typeof item === 'object' ? item.id : item))
            : [];

        payload.append('user_divisions', JSON.stringify(divisionIds));
        payload.append('additional_distributors', JSON.stringify(data?.additional_distributors));
        payload.append('is_default_general_menu_accessibility', data.is_default_general_menu_accessibility)
        payload.append('is_default_menu_accessibility', data.is_default_menu_accessibility)


        try {
            const response = await apiRequest({
                url: settingsConfig.updateUser,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })
            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'User updated successfully')
                fetchApprovedUsers()
            } else {
                toast.error(response?.message || 'Failed to update user')
            }
            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const fetchUserDetails = async (id) => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: `${settingsConfig.updateUser}?userID=${encodeURIComponent(id)}`,
                method: 'GET',
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                setUserDetails(response.data)
                return response
            } else {
                toast.error(response.message)
            }
        } catch (error) {
            console.error('Error fetching user details:', error)
        } finally {
            setLoading(false)
        }
    }

    const logoutClear = async () => {
        try {
            const response = await apiRequest({
                url: authConfig.logoutEndPoint,
                method: 'GET',
                token,
            })

            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const downloadUserActivityDetails = async (id) => {
        setLoading(true)

        const payload = new FormData()
        payload.append('auth_user_id', id)

        try {
            const response = await apiRequest({
                url: settingsConfig.downloadUserActivity,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message || 'User updated successfully')
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const exportAllUsers = async () => {
        setLoading(true)

        try {
            const response = await apiRequest({
                url: settingsConfig.exportAllUsers,
                method: 'GET',
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
                return response
            } else {
                toast.error(response?.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const syncLocationGroups = async (id) => {
        setLoading(true)

        const payload = new FormData()
        payload.append('sys_user_id', id)

        try {
            const response = await apiRequest({
                url: settingsConfig.syncLocationGroups,
                method: 'POST',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
            throw error
        } finally {
            setLoading(false)
        }
    }


    const deleteUserCustomAccessibility = async (id) => {
        setLoading(true)

        const payload = new FormData()
        payload.append('userID', id)

        try {
            const response = await apiRequest({
                url: settingsConfig.deleteUserCustomAccessibility,
                method: 'DELETE',
                data: payload,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                token,
            })

            if (response?.messageCode === 200 && response?.messageType === 'success') {
                toast.success(response?.message)
            } else {
                toast.error(response?.message)
            }
            return response
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
            throw error
        } finally {
            setLoading(false)
        }
    }

    const values = {
        loading,
        usersForApproval,
        approvedUsers,
        permissionsOptions,
        loadingPermissions,
        setPermissionsOptions,
        saveRolePermissions,
        fetchRolePermissions,
        fetchUsersForApproval,
        deleteUncheckedPermissions,
        submitUserApproval,
        fetchApprovedUsers,
        inviteUser,
        resetPassword,
        userAction,
        loginAsUser,
        user,
        userDetails,
        isImpersonating,
        previousUserData,
        revertImpersonation,
        logout,
        updateUser,
        fetchUserDetails,
        logoutClear,
        downloadUserActivityDetails,
        exportAllUsers,
        syncLocationGroups,
        deleteUserCustomAccessibility,
        setLoading
    }

    return <UsersContext.Provider value={values}>{children}</UsersContext.Provider>
}

export { UsersContext, UsersProvider }
