// // ** React Imports
// import { useEffect } from 'react'

// // ** Next Import
// import { useRouter } from 'next/router'

// // ** Hooks Import
// import { useAuth } from 'src/hooks/authentication/useAuth'

// const AuthGuard = props => {
//   const { children, fallback } = props
//   const auth = useAuth()
//   const router = useRouter()
//   useEffect(
//     () => {
//       if (!router.isReady) {
//         return
//       }

//       console.log(auth.user === null && !localStorage.getItem('userData'), auth.user, localStorage.getItem('userData'))
//       if (auth.user === null && !localStorage.getItem('userData')) {
//         if (router.asPath !== '/') {
//           router.replace({
//             pathname: '/login',
//             query: { returnUrl: router.asPath }
//           })
//         } else {
//           router.replace('/login')
//         }
//       }
//     },
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//     [router.route]
//   )
//   if (auth.loading || auth.user === null) {
//     return fallback
//   }

//   return <>{children}</>
// }

// export default AuthGuard

import { useEffect } from 'react'

import { useRouter } from 'next/router'

import { useAuth } from 'src/hooks/authentication/useAuth'

const AuthGuard = ({ children, fallback = <div>Loading...</div> }) => {
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!router.isReady) return

    const userInStorage = localStorage.getItem('userData')

    if (!auth.user && !userInStorage && router.pathname !== '/login') {
      router.replace({
        pathname: '/login',
        query: { returnUrl: router.asPath }
      })
    }
  }, [router.isReady, auth.user, router.pathname, router.asPath])

  if (auth.loading || (!auth.user && router.pathname !== '/login')) {
    return fallback
  }

  return <>{children}</>
}

export default AuthGuard
