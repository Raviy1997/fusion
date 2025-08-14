// ** React Imports
import { useEffect, useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Context Imports
import { AbilityContext } from 'src/layouts/components/acl/Can'

// ** Config Import
import { buildAbilityFor } from 'src/configs/acl'

// ** Component Import
import NotAuthorized from 'src/pages/401'
import Spinner from 'src/@core/components/spinner'
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Hooks
import { useAuth } from 'src/hooks/authentication/useAuth'

// ** Util Import
import getHomeRoute from 'src/layouts/components/acl/getHomeRoute'
import { useSpinner } from 'src/context/SpinnerContext'
import { userRoles } from 'src/hooks/settings/userRole'





const menuPath = {
  Products: [{ name: 'Products', path: '/products/' }],
  TrayMinder: [{ name: 'TrayMinder', path: '/trayMinder/' }],
  'Sales Orders': [
    { name: "Saved Orders", path: "/sales/orders-without-po/" },
    { name: 'Submitted Orders', path: '/sales/orders-with-po/' },
    { name: 'Create New Order', path: '/sales/bill-facility/' },
    { name: "Override Requests", path: "/sales/override-requests/" }
  ],
  'Inventory Orders': [
    { name: 'Saved Orders', path: '/inventory/savedOrders/' },
    { name: 'Submitted Orders', path: '/inventory/submittedOrders/' },
    { name: 'Create New Order', path: '/inventory/createInventoryOrder/' }
  ],
  Sales: [
    { name: 'Commission Summary', path: '/report/sales/salesCommissionSummary/' },
    { name: 'Order Summary', path: '/report/sales/salesOrderSummary/' }
  ],
  Inventory: [
    { name: 'Available For Sale', path: '/report/inventory/availableForSale/' }
  ],
  Miscellaneous: [
    { name: 'Sales Order With Prcing', path: '/report/miscellaneous/salesOrderWithPricing/' },
    { name: 'Sales Order Without Prcing', path: '/report/miscellaneous/salesOrderWithoutPricing/' },
    { name: 'Royalty Report', path: '/report/miscellaneous/royaltyReport/' }
  ],
  'My Team': [
    { name: 'My Distributor', path: '/myteam/mydistributors/' },
    { name: 'My Physicians', path: '/myteam/mydoctors/' },
    { name: 'My Facilities', path: '/myteam/myfacilities/' }
  ],
  Forms: [{ name: 'Forms', path: '/forms/' }],
  'Resource Center': [{ name: 'Resource Center', path: '/resourceCenter/' }]
}

const getAllowedPaths = sourceMenu => {
  const paths = []

  sourceMenu?.forEach(section => {
    section.menu?.forEach(menu => {
      const staticMenus = menuPath[menu.main_menu_name]

      if (menu.isActive === 1) {
        if (menu.menu_items.length === 0) {
          if (staticMenus?.[0]?.path) {
            paths.push(staticMenus[0].path)
          }
        } else {
          menu.menu_items.forEach(item => {
            if (item.isActive === 1) {
              const matched = staticMenus?.find(m => m.name === item.menu_item_name)
              if (matched?.path) {
                paths.push(matched.path)
              }
            }
          })
        }
      }
    })
  })

  return paths
}



const AclGuard = props => {
  // ** Props
  const { aclAbilities, children, guestGuard = false, authGuard = true } = props

  // ** Hooks
  const auth = useAuth()
  const router = useRouter()


  const roles = userRoles()
  const rolesData = roles?.roleMenu?.data

  const [token, setToken] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('accessToken');
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    if (token) {
      roles.fetchRoleMenu()
    }
  }, [token])


  const [redirecting, setRedirecting] = useState(false)
  // ** Vars
  let ability
  useEffect(() => {
    if (auth.user && auth.user.role && !guestGuard && router.route === '/') {
      const homeRoute = getHomeRoute(auth.user.role)
      router.replace(homeRoute)
    }
  }, [auth.user, guestGuard, router])

  if (auth.user && !ability) {
    ability = buildAbilityFor(auth.user.role, aclAbilities.subject, rolesData)
    if (router.route === '/') {
      return <Spinner />
    }
  }

  if (guestGuard || router.route === '/404' || router.route === '/500' || !authGuard) {
    if (auth.user && ability) {
      return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
    } else {
      return <>{children}</>
    }
  }

  if (ability && auth.user && ability.can(aclAbilities.action, aclAbilities.subject)) {

    const rawMenuAccess =
      auth.user?.custom_menu_accessibility && auth.user.custom_menu_accessibility.length > 0
        ? auth.user.custom_menu_accessibility
        : auth.user?.roleMenu || []


    const allowedPaths = getAllowedPaths(rawMenuAccess)
    // const allowedPaths = getAllowedPaths(auth.user?.custom_menu_accessibility || [])
    const restrictedPaths = Object.values(menuPath).flat().map(item => item.path.replace(/\/$/, ''))
    const allowedPathsNormalized = allowedPaths.map(p => p.replace(/\/$/, ''))
    const currentPath = router.pathname

    const rawGeneralAccess = auth?.user?.general_menu_accessibility
    let generalAccess = []

    if (typeof rawGeneralAccess === 'string') {
      try {
        const parsed = JSON.parse(rawGeneralAccess)
        if (Array.isArray(parsed)) generalAccess = parsed
      } catch (e) {
        generalAccess = []
      }
    } else if (Array.isArray(rawGeneralAccess)) {
      generalAccess = rawGeneralAccess
    }

    const isSettingsRoute = currentPath === '/settings'
    const canAccessSettings = generalAccess.length > 0
    const restrictSettings = isSettingsRoute && !canAccessSettings

    const isRestrictedPage = restrictedPaths.some(path => currentPath.startsWith(path))
    const hasAccess = isSettingsRoute ? canAccessSettings : allowedPathsNormalized.some(path => currentPath.startsWith(path))

    if ((isRestrictedPage && !hasAccess) || restrictSettings) {

      if (!redirecting) {
        setRedirecting(true)

        setTimeout(() => {
          router.replace('/')
        }, 2000)
      }
      return (
        <BlankLayout>
          <NotAuthorized />
        </BlankLayout>
      )
    }

    if (router.route === '/') {
      return <Spinner />
    }
    const GlobalSpinner = () => {
      const { loading } = useSpinner()
      if (!loading) return null

      return loading ? (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 9999,
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Spinner />
        </div>
      ) : null
    }


    return <AbilityContext.Provider value={ability}>
      <GlobalSpinner />
      {children}
    </AbilityContext.Provider>
  }

  // Render Not Authorized component if the current user has limited access
  // const restrictedPaths = Object.values(menuPath).flat().map(item => item.path)

  // const isRestrictedPage = restrictedPaths.some(path => router.pathname.startsWith(path))
  // const hasAccess = allowedPaths.some(path => router.pathname.startsWith(path))


  // if (isRestrictedPage && !hasAccess) {
  //   return (
  //     <BlankLayout>
  //       <NotAuthorized />
  //     </BlankLayout>
  //   )
  // }


}

export default AclGuard
