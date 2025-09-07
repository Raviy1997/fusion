// ** React Imports
import { useEffect } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Hooks Import
import { useAuth } from 'src/hooks/authentication/useAuth'
import toast from 'react-hot-toast'

const GuestGuard = props => {
  const { children, fallback } = props
  const auth = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (!router.isReady) {
      return
    }
    const restrictedForAuth = ['/login', '/register', '/forgot-password']
    if (window.localStorage.getItem('userData') && restrictedForAuth.includes(router.pathname)) {
      toast.error("You are already logged in. Please log out before continuing.");
      setTimeout(() => {
        router.replace('/')
      }, 2000);
      // optional: hard reload to rehydrate
      // window.location.reload()
    }
  }, [router.isReady, router.pathname])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  if (auth.loading || (!auth.loading && auth.user !== null)) {
    return fallback
  }

  return <>{children}</>
}

export default GuestGuard
