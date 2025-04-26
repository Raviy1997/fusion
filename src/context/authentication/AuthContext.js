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

// ** Defaults
const defaultProvider = {
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  // logout: () => Promise.resolve()
}
const AuthContext = createContext(defaultProvider)

const AuthProvider = ({ children }) => {
  // ** States
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(defaultProvider.loading)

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
      form.append('username', params.username)
      form.append('password', params.password)
      form.append('client_id', process.env.NEXT_PUBLIC_CLIENT_ID)

      form.append('client_secret', process.env.NEXT_PUBLIC_CLIENT_SECRET)

      form.append('grant_type', 'password')

      const response = await apiRequest({
        url: authConfig.loginEndpoint,
        method: 'POST',
        data: form,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })

      const { access_token, refresh_token } = response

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

    } catch (error) {
      if (errorCallback) errorCallback(error)
    }
  }


  const values = {
    user,
    loading,
    setUser,
    setLoading,
    login: handleLogin,
    // logout: handleLogout
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
