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





// const menuPath = {
//   Products: [{ name: 'Products', path: '/products/' }],
//   TrayMinder: [{ name: 'TrayMinder', path: '/trayMinder/' }],
//   'Sales Orders': [
//     { name: "Saved Orders", path: "/sales/orders-without-po/" },
//     { name: 'Submitted Orders', path: '/sales/orders-with-po/' },
//     { name: 'Create New Order', path: '/sales/bill-facility/' },
//     { name: "Override Requests", path: "/sales/override-requests/" }
//   ],
//   'Inventory Orders': [
//     { name: 'Saved Orders', path: '/inventory/savedOrders/' },
//     { name: 'Submitted Orders', path: '/inventory/submittedOrders/' },
//     { name: 'Create New Order', path: '/inventory/createInventoryOrder/' }
//   ],
//   Sales: [
//     { name: 'Commission Summary', path: '/report/sales/salesCommissionSummary/' },
//     { name: 'Order Summary', path: '/report/sales/salesOrderSummary/' }
//   ],
//   Inventory: [
//     { name: 'Available For Sale', path: '/report/inventory/availableForSale/' }
//   ],
//   Miscellaneous: [
//     { name: 'Sales Order With Prcing', path: '/report/miscellaneous/salesOrderWithPricing/' },
//     { name: 'Sales Order Without Prcing', path: '/report/miscellaneous/salesOrderWithoutPricing/' },
//     { name: 'Royalty Report', path: '/report/miscellaneous/royaltyReport/' }
//   ],
//   'My Team': [
//     { name: 'My Distributor', path: '/myteam/mydistributors/' },
//     { name: 'My Physicians', path: '/myteam/mydoctors/' },
//     { name: 'My Facilities', path: '/myteam/myfacilities/' }
//   ],
//   Forms: [{ name: 'Forms', path: '/forms/' }],
//   'Resource Center': [{ name: 'Resource Center', path: '/resourceCenter/' }]
// }


const menuPath = {
  "1": [{ name: "1", path: "/dashboards/analytics/" }],
  "2": [{ name: "2", path: "/products/" }],
  "14": [{ name: "14", path: "/trayMinder/" }],
  "5": [
    { name: "1", path: "/sales/orders-without-po/" },
    { name: "2", path: "/sales/orders-with-po/" },
    { name: "13", path: "/sales/bill-facility/" },
    { name: "17", path: "/sales/override-requests/" }
  ],
  "6": [
    { name: "3", path: "/inventory/saved-orders/" },
    { name: "4", path: "/inventory/submitted-orders/" },
    { name: "14", path: "/request-inventory/" }
  ],
  "7": [
    { name: "5", path: "/report/sales/sales-commission-summary/" },
    { name: "6", path: "/report/sales/sales-order-summary/" },
    { name: "16", path: "/report/itemized-sales/" }
  ],
  "8": [{ name: "7", path: "/report/inventory/available-for-sales/" }],
  "9": [
    { name: "8", path: "/report/sales-orders-with-pricing/" },
    { name: "9", path: "/report/sales-orders-without-pricing/" },
    { name: "15", path: "/reports/royalty-report/" }
  ],
  "15": [{ name: "15", path: "/report/doctor/" }],
  "10": [
    { name: "10", path: "/myteam/mydistributors/" },
    { name: "11", path: "/my-doctors/" },
    { name: "12", path: "/myteam/myfacilities/" }
  ],
  "11": [{ name: "11", path: "/forms/" }],
  "12": [{ name: "12", path: "/resource-center/" }],
  "16": [{ name: "16", path: "/product-category-dashboard/" }],
  "17": [{ name: "17", path: "/national-account-dashboard/" }],
};

// const getAllowedPaths = (sourceMenu) => {
//   const pathsSet = new Set();
//   const normalize = p => p?.replace(/\/$/, "").toLowerCase();

//   sourceMenu?.forEach(section => {
//     section?.menu?.forEach(menu => {
//       const staticMenus = menuPath[menu?.main_menu_id];
//       if (!staticMenus) return;

//       const subItems = menu.menu_items || [];
//       if (!subItems.length) {
//         // top-level only if parent is active
//         if (menu?.isActive === 1) {
//           const matched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
//           if (matched?.path) pathsSet.add(normalize(matched.path));
//         }
//       } else {
//         // allow active sub-items even if parent.isActive === 0
//         subItems.forEach(item => {
//           if (item?.isActive === 1) {
//             const matched = staticMenus.find(m => String(m.name) === String(item.menu_item_id));
//             if (matched?.path) pathsSet.add(normalize(matched.path));
//           }
//         });
//         // if parent itself is active, include its top-level path too
//         if (menu?.isActive === 1) {
//           const parentMatched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
//           if (parentMatched?.path) pathsSet.add(normalize(parentMatched.path));
//         }
//       }
//     });
//   });

//   return Array.from(pathsSet);
// };


const getAllowedPaths = (sourceMenu) => {
  const pathsSet = new Set();
  const normalize = (p) => p?.replace(/\/$/, "").toLowerCase();

  sourceMenu?.forEach(section => {
    section?.menu?.forEach(menu => {
      const staticMenus = menuPath[menu?.main_menu_id];
      if (!staticMenus) return;

      const subItems = menu?.menu_items || [];

      // Case 1: parent inactive + no submenu → restrict
      if (menu.isActive !== 1 && subItems.length === 0) return;

      // Case 2: parent inactive + submenu → allow only active children
      if (menu.isActive !== 1 && subItems.length > 0) {
        subItems.forEach(item => {
          if (item?.isActive === 1) {
            const matched = staticMenus.find(m => String(m.name) === String(item.menu_item_id));
            if (matched?.path) pathsSet.add(normalize(matched.path));
          }
        });
        return;
      }

      // Case 3: parent active + no submenu → allow parent
      if (menu.isActive === 1 && subItems.length === 0) {
        const matched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
        if (matched?.path) pathsSet.add(normalize(matched.path));
        return;
      }

      // Case 4: parent active + has submenu
      if (menu.isActive === 1 && subItems.length > 0) {
        const activeChildren = subItems.filter(item => item?.isActive === 1);

        if (activeChildren.length > 0) {
          // allow children
          activeChildren.forEach(item => {
            const matched = staticMenus.find(m => String(m.name) === String(item.menu_item_id));
            if (matched?.path) pathsSet.add(normalize(matched.path));
          });
        } else {
          // all children inactive → still allow parent
          const parentMatched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
          if (parentMatched?.path) pathsSet.add(normalize(parentMatched.path));
        }
      }
    });
  });

  return Array.from(pathsSet);
};


// const getAllowedPaths = (sourceMenu) => {
//   const paths = [];

//   sourceMenu?.forEach((section) => {
//     section?.menu?.forEach((menu) => {
//       if (menu?.isActive !== 1) return;

//       const staticMenus = menuPath[menu?.main_menu_id];
//       if (!staticMenus) return;

//       if (!menu.menu_items || menu.menu_items.length === 0) {
//         if (staticMenus?.[0]?.path) {
//           paths.push(staticMenus[0].path.replace(/\/$/, ""));
//         }
//       } else {
//         menu.menu_items.forEach((item) => {
//           if (item?.isActive === 1) {
//             const matched = staticMenus.find((m) => m.name === String(item.menu_item_id));
//             if (matched?.path) {
//               paths.push(matched.path.replace(/\/$/, ""));
//             }
//           }
//         });
//       }
//     });
//   });

//   return paths;
// };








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

      if (['/login', '/register'].includes(router.pathname)) {
        router.replace('/');
        window.location.reload();
      }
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
    // const allowedPathsNormalized = allowedPaths.map(p => p.replace(/\/$/, ''))
    // const allowedPathsNormalized = allowedPaths.flatMap(p => {
    //   const cleanPath = p.replace(/\/$/, "")
    //   switch (cleanPath) {
    //     // dashboards
    //     case "/national-account-dashboard":
    //       return [cleanPath, "/dashboards/nationalAccountDashboard"]
    //     case "/product-category-dashboard":
    //       return [cleanPath, "/dashboards/productCategoryDashboard"]

    //     // sales
    //     case "/sales/orders-without-po":
    //       return [cleanPath, "/sales/savedOrders"]
    //     case "/sales/orders-with-po":
    //       return [cleanPath, "/sales/submittedOrders"]
    //     case "/sales/override-requests":
    //       return [cleanPath, "/sales/overrideRequests"]
    //     case "/sales/bill-facility":
    //       return [cleanPath, "/sales/createSalesOrder"]
    //     case "/sales/bill-facility-confirm":
    //       return [cleanPath, "/sales/billFacilityConfirm"]
    //     case "/sales/orders-without-po/add-po":
    //       return [cleanPath, "/sales/addPo"]
    //     case "/sales/edit-bill-facility/:path*":
    //       return [cleanPath, "/sales/editCreateSalesOrder/:path*"]


    //     // inventory
    //     case "/inventory/saved-orders":
    //       return [cleanPath, "/inventory/savedOrders"]
    //     case "/inventory/submitted-orders":
    //       return [cleanPath, "/inventory/submittedOrders"]
    //     case "/request-inventory":
    //       return [cleanPath, "/inventory/createInventoryOrder"]

    //     // doctors
    //     case "/my-doctors":
    //       return [cleanPath, "/mydoctor"]
    //     case "/my-doctor/:id":
    //       return [cleanPath, "/mydoctor/doctorDetail"]

    //     // reports
    //     case "/report/sales/sales-order-summary":
    //       return [cleanPath, "/report/sales/salesOrderSummary"]
    //     case "/report/sales/sales-commission-summary":
    //       return [cleanPath, "/report/sales/salesCommissionSummary"]
    //     case "/report/itemized-sales/":
    //       return [cleanPath, "/report/sales/itemizedSales"]

    //     case "/report/inventory/available-for-sales":
    //       return [cleanPath, "/report/inventory/availableForSale"]
    //     case "/report/sales-orders-with-pricing":
    //       return [cleanPath, "/report/miscellaneous/salesOrderWithPricing"]
    //     case "/report/sales-orders-without-pricing":
    //       return [cleanPath, "/report/miscellaneous/salesOrderWithoutPricing"]
    //     case "/reports/royalty-report":
    //       return [cleanPath, "/report/miscellaneous/royaltyReport "]

    //     case "/resource-center":
    //       return [cleanPath, "/resourceCenter "]

    //     default:
    //       return [cleanPath]
    //   }
    // })


    const allowedPathsNormalized = allowedPaths.flatMap(p => {
      const cleanPath = p.replace(/\/$/, "")
      switch (cleanPath) {
        // dashboards
        case "/national-account-dashboard":
          return [cleanPath, "/dashboards/nationalAccountDashboard"]
        case "/product-category-dashboard":
          return [cleanPath, "/dashboards/productCategoryDashboard"]

        // sales
        case "/sales/orders-without-po":
          return [cleanPath, "/sales/savedOrders"]
        case "/sales/orders-with-po":
          return [cleanPath, "/sales/submittedOrders"]
        case "/sales/override-requests":
          return [cleanPath, "/sales/overrideRequests"]
        case "/sales/bill-facility":
          return [cleanPath, "/sales/createSalesOrder"]
        case "/sales/bill-facility-confirm":
          return [cleanPath, "/sales/billFacilityConfirm"]
        case "/sales/orders-without-po/add-po":
          return [cleanPath, "/sales/addPo"]
        case "/sales/edit-bill-facility/:path*":
          return [cleanPath, "/sales/editCreateSalesOrder/:path*"]

        // inventory orders (corrected)
        case "/inventory/savedOrders":
          return [cleanPath, "/inventory/savedOrders"]
        case "/inventory/submittedOrders":
          return [cleanPath, "/inventory/submittedOrders"]
        case "/inventory/createInventoryOrder":
          return [cleanPath, "/inventory/createInventoryOrder"]

        // doctors
        case "/my-doctors":
          return [cleanPath, "/mydoctor"]
        case "/my-doctor/:id":
          return [cleanPath, "/mydoctor/doctorDetail"]

        // reports (sales)
        case "/report/sales/sales-order-summary":
          return [cleanPath, "/report/sales/salesOrderSummary"]
        case "/report/sales/sales-commission-summary":
          return [cleanPath, "/report/sales/salesCommissionSummary"]
        case "/report/sales/itemizedSales":
          return [cleanPath, "/report/sales/itemizedSales"]

        // reports (inventory)
        case "/report/inventory/availableForSale":
          return [cleanPath, "/report/inventory/availableForSale"]

        // reports (miscellaneous)
        case "/report/miscellaneous/salesOrderWithPricing":
          return [cleanPath, "/report/miscellaneous/salesOrderWithPricing"]
        case "/report/miscellaneous/salesOrderWithoutPricing":
          return [cleanPath, "/report/miscellaneous/salesOrderWithoutPricing"]
        case "/report/miscellaneous/royaltyReport":
          return [cleanPath, "/report/miscellaneous/royaltyReport"]

        // resource center
        case "/resourceCenter":
          return [cleanPath, "/resourceCenter"]

        case "/trayMinder":
          return [cleanPath, "/trayMinder"]

        default:
          return [cleanPath]
      }
    })



    // const currentPath = router.pathname
    // const currentPath = router.pathname.replace(/\/$/, "");
    const currentPath = router.asPath.replace(/\/$/, "")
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
        const firstAllowedPath = allowedPathsNormalized.length > 0 ? allowedPathsNormalized[0] : '/';
        router.replace(firstAllowedPath);
        // setTimeout(() => {
        //   router.replace('/')
        // }, 2000)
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
