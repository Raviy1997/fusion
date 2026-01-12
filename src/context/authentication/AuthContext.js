// ** React Imports
import { createContext, useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Axios
import axios from 'axios'

// ** Config
import authConfig from 'src/configs/auth'
import { apiRequest } from 'src/store/apiHelper'
import { fetchUserProfile } from './utils/authHelpers'
import toast from 'react-hot-toast';

// ** Defaults
const defaultProvider = {
  user: null,
  loading: true,
  setUser: () => null,
  setUserRole: () => null,
  userRole: null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  validateUser: () => Promise.resolve(),
  registerUser: () => Promise.resolve(),
  loginTrainingPortal: () => Promise.resolve(),
  forgotPassword: () => Promise.resolve(),
  checkPasswordStatus: () => Promise.resolve(),
  changePassword: () => Promise.resolve(),
  // logout: () => Promise.resolve()
}
const AuthContext = createContext(defaultProvider)

const AuthProvider = ({ children }) => {
  // ** States
  const [user, setUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(false)

  // ** Hooks
  const router = useRouter()

  useEffect(() => {
    const storedUser = window.localStorage.getItem('userData')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const handleLogin = async (params, errorCallback) => {
    try {
      const form = new URLSearchParams()
      form.append('email', params.email)
      form.append('password', params.password)
      // form.append('client_id', process.env.NEXT_PUBLIC_CLIENT_ID)

      // form.append('client_secret', process.env.NEXT_PUBLIC_CLIENT_SECRET)

      // form.append('grant_type', 'password')

      const response = await apiRequest({
        url: authConfig.loginEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })


      if (response?.messageCode === 400 && response?.messageType === 'error') {
        toast.error(response?.message)
        return
      }
      const { access_token, refresh_token } = response?.data

      const userData = await fetchUserProfile(access_token)

      localStorage.setItem(authConfig.storageTokenKeyName, access_token)
      localStorage.setItem('userData', JSON.stringify(userData))


      const sessionProfile = {
        userFullName: userData.userFullName,
        role: userData.role,
        fishbowl_sys_id: userData.fishbowl_sys_id,
        fishbowl_connection_token: userData.fishbowl_connection_token,
        usersession: userData.fishbowl_sys_id
      }

      sessionStorage.setItem('sessionUserData', JSON.stringify(sessionProfile))



      setUser(userData)

      const returnUrl = router.query.returnUrl
      const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : '/'
      router.replace(redirectURL)
      toast.success("Welcome back !")
    } catch (error) {
      toast.error(error.response?.data?.message)
      if (errorCallback) errorCallback(error)
    }
  }

  const validateUser = async (username, email, errorCallback) => {
    // setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('email', email)
      form.append('username', username || '')

      const response = await apiRequest({
        url: authConfig.validateUserEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      })
      if (response?.messageCode === 200 && response?.messageType === 'success') {
        setUserRole(response.data)
        return response
      } else {
        setUserRole(null)
        toast.error(response.message)
      }

    } catch (error) {
    }
    // finally {
    //   setLoading(false)
    // }
  }

  const registerUser = async (formData, errorCallback) => {
    try {
      const form = new FormData()
      form.append('username', formData.username);
      form.append('email', formData.email);
      form.append('first_name', formData.firstName);
      form.append('last_name', formData.lastName);
      form.append('ssn', '');
      form.append('phone_number', formData.phoneNumber);
      form.append('primary_address', formData.primaryAddress);
      form.append('city', formData.city);
      form.append('zip', formData.zip);
      form.append('dist_or_salesrep', formData.roleName);
      form.append('ship_radio', formData.ship_radio);
      form.append('primary_area', formData.primaryServiceArea || '');
      form.append('primary_surgeons', formData.primarySurgeons || '');
      form.append('prospective_surgeons', formData.prospectiveSurgeons || '');
      form.append('facility_name', formData.facilityName || '');
      form.append('facility_phone', formData.facilityPhone || '');
      form.append('facility_street', formData.facilityStreet || '');
      form.append('facility_city', formData.facilityCity || '');
      form.append('facility_state', formData.facilityState || '');
      form.append('facility_zip', formData.facilityZip || '');
      form.append('ein', formData.ein || '');
      form.append('file', formData.file || '');
      form.append('ship_primary_address', formData.ship_primary_address || '');
      form.append('ship_city', formData.ship_city || '');
      form.append('ship_state', formData.ship_state || '');
      form.append('ship_zip', formData.ship_zip || '');
      form.append('job_title', formData.job_title || '');
      form.append('check_privacy_policy', formData.privacyPolicy ? 'true' : 'false');
      form.append('check_terms_conditions', formData.termsAndConditions ? 'true' : 'false');
      form.append('confirm_password', formData.password);
      form.append('state', formData.state);
      form.append('legal_name', formData.distributorName || '');
      form.append('secondary_area', formData.secondaryServiceArea || '');
      form.append('facility_country', formData.facilityCountry || '');
      form.append('roleID', formData.roleID || '');
      form.append('file', formData.w9_file || null)


      const response = await apiRequest({
        url: authConfig.registerEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })
      if (response?.messageCode === 200 && response?.messageType === 'success') {
        toast.success(response?.message)
      } else {
        toast.error(response?.message)
      }
      return response
    } catch (error) {
      toast.error(error.response?.data?.message)
    }
  }


  const loginTrainingPortal = async (sameTab = false) => {
    // setLoading(true)

    try {
      const response = await apiRequest({
        url: authConfig.trainingPortalEndPoint,
        method: 'GET',
      })
      if (response?.messageCode === 200 && response?.messageType === 'success') {
        const loginUrl = response?.data?.lsm_login_url
        if (loginUrl) {
          if (sameTab) {
            window.location.href = loginUrl;
          } else {
            window.open(loginUrl, '_blank');
          }
        }
        return response
      } else {
        toast.error(response.message)
      }
    } catch (error) {
    } finally {
      // setLoading(false)
    }
  }

  const forgotPassword = async (email) => {
    // setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('email', email)

      const response = await apiRequest({
        url: authConfig.forgotPasswordEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      })

      if (response?.messageCode === 200 && response?.messageType === 'success') {
        toast.success(response.message)
      } else {
        toast.error(response.message)
      }
      return response
    } catch (error) {
    }
    finally {
      // setLoading(false)
    }
  }

  const checkPasswordStatus = async (userID) => {
    // setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('userID', userID)

      const response = await apiRequest({
        url: authConfig.checkPasswordEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      })
      if (response?.messageCode === 200 && response?.messageType === 'success') {
        return response
      } else {
        toast.error(response.message)
      }
    } catch (error) {
    }
    finally {
      // setLoading(false)
    }
  }

  const changePassword = async (userID, password) => {
    // setLoading(true)
    try {
      const form = new URLSearchParams()
      form.append('userID', userID)
      form.append('password', password)

      const response = await apiRequest({
        url: authConfig.changePasswordEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      })
      if (response.messageCode === 200 && response.messageType === 'success') {
        toast.success(response.message)
      } else {
        toast.error(response.message)
      }
      return response
    } catch (error) {
    }
    finally {
      // setLoading(false)
    }
  }

  const values = {
    user,
    loading,
    setUser,
    setLoading,
    login: handleLogin,
    validateUser: validateUser,
    registerUser,
    userRole,
    loginTrainingPortal,
    forgotPassword,
    checkPasswordStatus,
    changePassword,
    // logout: handleLogout
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
