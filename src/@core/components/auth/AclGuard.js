import { useEffect, useState } from 'react'

import { useRouter } from 'next/router'

import { AbilityContext } from 'src/layouts/components/acl/Can'

import { buildAbilityFor } from 'src/configs/acl'

import NotAuthorized from 'src/pages/401'
import Spinner from 'src/@core/components/spinner'
import TransparentSpinner from 'src/@core/components/transparentSpinner'
import BlankLayout from 'src/@core/layouts/BlankLayout'

import { useAuth } from 'src/hooks/authentication/useAuth'

import getHomeRoute from 'src/layouts/components/acl/getHomeRoute'
import { useSpinner } from 'src/context/SpinnerContext'
import { userRoles } from 'src/hooks/settings/userRole'
import { DashboardSkeleton } from 'src/@core/layouts/DashboardSkeleton'
import { getUrlName, logUserActivity } from 'src/@core/layouts/utils'
import { useWidgetPermissions } from 'src/hooks/permissions/widgetPermissions'



const menuPath = {
  "1": [{ name: "1", path: "/dashboards/analytics/" }],
  "2": [{ name: "2", path: "/products/" }],
  "14": [{ name: "14", path: "/tray-minder/" }],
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
    { name: "15", path: "/reports/royalty-report/" },
    { name: "18", path: "/reports/training-report/" },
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

const getAllowedPaths = (sourceMenu) => {
  const pathsSet = new Set();
  const normalize = (p) => p?.replace(/\/$/, "").toLowerCase();

  sourceMenu?.forEach(section => {
    section?.menu?.forEach(menu => {
      const staticMenus = menuPath[menu?.main_menu_id];
      if (!staticMenus) return;

      const subItems = menu?.menu_items || [];

      if (menu.isActive !== 1 && subItems.length === 0) return;

      if (menu.isActive !== 1 && subItems.length > 0) {
        subItems.forEach(item => {
          if (item?.isActive === 1) {
            const matched = staticMenus.find(m => String(m.name) === String(item.menu_item_id));
            if (matched?.path) pathsSet.add(normalize(matched.path));
          }
        });
        return;
      }

      if (menu.isActive === 1 && subItems.length === 0) {
        const matched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
        if (matched?.path) pathsSet.add(normalize(matched.path));
        return;
      }

      if (menu.isActive === 1 && subItems.length > 0) {
        const activeChildren = subItems.filter(item => item?.isActive === 1);

        if (activeChildren.length > 0) {
          activeChildren.forEach(item => {
            const matched = staticMenus.find(m => String(m.name) === String(item.menu_item_id));
            if (matched?.path) pathsSet.add(normalize(matched.path));
          });
        } else {
          const parentMatched = staticMenus.find(m => String(m.name) === String(menu.main_menu_id));
          if (parentMatched?.path) pathsSet.add(normalize(parentMatched.path));
        }
      }
    });
  });

  return Array.from(pathsSet);
};


const getCurrentPagePermission = (sourceMenu, currentPath) => {
  const normalizedPath = currentPath.replace(/\/$/, "").toLowerCase();

  for (const section of sourceMenu || []) {
    for (const menu of section?.menu || []) {

      const staticMenus = menuPath[menu?.main_menu_id];

      if (!staticMenus) continue;

      for (const item of menu?.menu_items || []) {

        const matchedChild = staticMenus.find(
          m =>
            String(m.name) === String(item.menu_item_id) &&
            normalizedPath.startsWith(
              m.path.replace(/\/$/, "").toLowerCase()
            )
        );

        if (matchedChild) {
          return {
            section_name: section?.menuSection,
            main_menu_id: menu?.main_menu_id,
            main_menu_name: menu?.menu_name,
            menu_item_id: item?.menu_item_id,
            menu_item_name: item?.menu_item_name,
            page_path: matchedChild.path
          };
        }
      }

      const matchedParent = staticMenus.find(
        m =>
          String(m.name) === String(menu.main_menu_id) &&
          normalizedPath.startsWith(
            m.path.replace(/\/$/, "").toLowerCase()
          )
      );

      if (matchedParent) {
        return {
          section_name: section?.menuSection,
          main_menu_id: menu?.main_menu_id,
          main_menu_name: menu?.menu_name,
          menu_item_id: 0,
          menu_item_name: 0,
          page_path: matchedParent.path
        };
      }
    }
  }

  return null;
};



const AclGuard = props => {
  const { aclAbilities, children, guestGuard = false, authGuard = true } = props

  const auth = useAuth()
  const router = useRouter()
  const permissions = useWidgetPermissions()


  const roles = userRoles()
  const rolesData = roles?.roleMenu?.data

  const [token, setToken] = useState(null);
  const [isActivityLoading, setIsActivityLoading] = useState(true);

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

  useEffect(() => {
    if (!auth?.user) return;

    const fetchPermissions = async () => {
      const sourceMenu =
        auth?.user?.custom_menu_accessibility ??
        auth?.user?.roleMenu ??
        [];

      const currentPermission = getCurrentPagePermission(
        sourceMenu,
        router.asPath
      );

      if (currentPermission) {
        await permissions.fetchWidgetPermissions(
          currentPermission?.main_menu_id,
          currentPermission?.menu_item_id
        );
      }
    };

    fetchPermissions();
  }, [router.asPath, auth?.user]);

  useEffect(() => {
    if (token && auth?.user) {

      const path = router.asPath.split('?')[0]
      const url_name = getUrlName(path)

      if (!url_name || url_name === 'Unknown') {
        setIsActivityLoading(false)
        return
      }

      setIsActivityLoading(true)

      logUserActivity({
        url_name,
        visited_url: path,
        token
      })
        .then(() => {
          setIsActivityLoading(false)
        })
        .catch(() => {
          setIsActivityLoading(false)
        })
    }
  }, [router.asPath, auth?.user, token])
  useEffect(() => {
    if (!auth?.user) return;

    const sourceMenu = auth?.user?.custom_menu_accessibility ?? auth?.user?.roleMenu ?? [];

    const activeSections = sourceMenu.filter(section =>
      section.isActive === 1 &&
      section.menu.some(menuItem => menuItem.isActive === 1)
    );

    const onlyTrainingPortalActive =
      activeSections.length === 1 &&
      activeSections[0].menuSection === "Training Portal";

    if (onlyTrainingPortalActive) {
      auth.loginTrainingPortal(true)
      return null
    }
  }, [auth?.user]);

  const [redirecting, setRedirecting] = useState(false)
  const [redirectPath, setRedirectPath] = useState(null);
  useEffect(() => {
    if (redirectPath) {
      router.replace(redirectPath);
    }
  }, [redirectPath]);
  let ability

  useEffect(() => {
    if (!auth?.user || guestGuard) return

    if (router.route === '/') {
      const homeRoute = getHomeRoute(auth.user.my_role_id)

      if (homeRoute && homeRoute !== router.asPath) {
        router.replace(homeRoute)
      }
    }
  }, [auth?.user, guestGuard])

  if (auth?.user && !ability) {
    ability = buildAbilityFor(auth?.user?.my_role_id, aclAbilities.subject, rolesData)
    if (router.route === '/') {
      return <Spinner />
    }
  }

  if (guestGuard || router.route === '/404' || router.route === '/500' || !authGuard) {
    if (auth?.user && ability) {
      return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
    } else {
      return <>{children}</>
    }
  }

  if (ability && auth?.user && ability.can(aclAbilities.action, aclAbilities.subject)) {
    const isReady =
      auth?.user &&
      rolesData &&
      !isActivityLoading;

    if (!isReady) {
      return <TransparentSpinner />;
    }
    const rawMenuAccess =
      auth?.user?.custom_menu_accessibility && auth?.user.custom_menu_accessibility.length > 0
        ? auth?.user.custom_menu_accessibility
        : auth?.user?.roleMenu || []

    const allowedPaths = getAllowedPaths(rawMenuAccess)
    const restrictedPaths = Object.values(menuPath).flat().map(item => item.path.replace(/\/$/, ''))
    const allowedPathsNormalized = allowedPaths.flatMap(p => {
      const cleanPath = p.replace(/\/$/, "")
      switch (cleanPath) {
        case "/national-account-dashboard":
          return [cleanPath, "/dashboards/nationalAccountDashboard"]
        case "/product-category-dashboard":
          return [cleanPath, "/dashboards/productCategoryDashboard"]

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

        case "/inventory/savedOrders":
          return [cleanPath, "/inventory/savedOrders"]
        case "/inventory/submittedOrders":
          return [cleanPath, "/inventory/submittedOrders"]
        case "/inventory/createInventoryOrder":
          return [cleanPath, "/inventory/createInventoryOrder"]

        case "/my-doctors":
          return [cleanPath, "/mydoctor"]
        case "/my-doctor/:id":
          return [cleanPath, "/mydoctor/doctorDetail"]

        case "/report/sales/sales-order-summary":
          return [cleanPath, "/report/sales/salesOrderSummary"]
        case "/report/sales/sales-commission-summary":
          return [cleanPath, "/report/sales/salesCommissionSummary"]
        case "/report/sales/itemizedSales":
          return [cleanPath, "/report/sales/itemizedSales"]

        case "/report/inventory/availableForSale":
          return [cleanPath, "/report/inventory/availableForSale"]

        case "/report/miscellaneous/salesOrderWithPricing":
          return [cleanPath, "/report/miscellaneous/salesOrderWithPricing"]
        case "/report/miscellaneous/salesOrderWithoutPricing":
          return [cleanPath, "/report/miscellaneous/salesOrderWithoutPricing"]
        case "/report/miscellaneous/royaltyReport":
          return [cleanPath, "/report/miscellaneous/royaltyReport"]

        case "/report/training-report":
          return [cleanPath, "/report/trainingReport"]

        case "/resourceCenter":
          return [cleanPath, "/resourceCenter"]

        case "/trayMinder":
          return [cleanPath, "/trayMinder"]

        default:
          return [cleanPath]
      }
    })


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

      const dashboardRoute = allowedPathsNormalized.find(path =>
        path.toLowerCase().includes('dashboard')
      );

      const targetPath =
        dashboardRoute ||
        (allowedPathsNormalized.length > 0 ? allowedPathsNormalized[0] : '/');

      if (targetPath && targetPath !== currentPath) {
        if (!redirecting) {
          setRedirecting(true);
          setRedirectPath(targetPath);
        }
        return <Spinner />;
      }

      return (
        <BlankLayout>
          <NotAuthorized />
        </BlankLayout>
      );
    }

    const GlobalSpinner = () => {
      const { loading } = useSpinner()
      if (!loading) return null

      return loading ? (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          // width: '100%',
          height: '100%',
          zIndex: 9999,
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
          className='global_spinner_loader'
        >
          <Spinner />
        </div>
      ) : null
    }

    const path = router.asPath.toLowerCase();

    const isDashboardRoute =
      path.startsWith('/dashboards/') ||
      path.startsWith('/dashboard/') ||
      path.endsWith('-dashboard/') ||
      path.endsWith('dashboard/');

    return <AbilityContext.Provider value={ability}>
      {isDashboardRoute ? <DashboardSkeleton /> : <GlobalSpinner />}
      {children}
    </AbilityContext.Provider>
  }

}

export default AclGuard
