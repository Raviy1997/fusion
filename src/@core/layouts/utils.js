import { Box, Typography } from "@mui/material"
import { GridFooterContainer, GridPagination } from "@mui/x-data-grid"
import axios from 'axios'

/**
 * Check for URL queries as well for matching
 * Current URL & Item Path
 *
 * @param item
 * @param activeItem
 */
export const handleURLQueries = (router, path) => {
  if (Object.keys(router.query).length && path) {
    const arr = Object.keys(router.query)

    return router.asPath.includes(path) && router.asPath.includes(router.query[arr[0]]) && path !== '/'
  }

  return false
}

/**
 * Check if the given item has the given url
 * in one of its children
 *
 * @param item
 * @param currentURL
 */
export const hasActiveChild = (item, currentURL) => {
  const { children } = item
  if (!children) {
    return false
  }
  for (const child of children) {
    if (child.children) {
      if (hasActiveChild(child, currentURL)) {
        return true
      }
    }
    const childPath = child.path

    // Check if the child has a link and is active
    if (
      child &&
      childPath &&
      currentURL &&
      (childPath === currentURL || (currentURL.includes(childPath) && childPath !== '/'))
    ) {
      return true
    }
  }

  return false
}

/**
 * Check if this is a children
 * of the given item
 *
 * @param children
 * @param openGroup
 * @param currentActiveGroup
 */
export const removeChildren = (children, openGroup, currentActiveGroup) => {
  children.forEach(child => {
    if (!currentActiveGroup.includes(child.title)) {
      const index = openGroup.indexOf(child.title)
      if (index > -1) openGroup.splice(index, 1)

      // @ts-ignore
      if (child.children) removeChildren(child.children, openGroup, currentActiveGroup)
    }
  })
}


export const CustomFooter = ({ totalRecords }) => (
  <GridFooterContainer>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        marginRight: '16px',
      }}
    >
      <Typography variant="body2">
        Total {totalRecords} records
      </Typography>
    </Box>
    <Box className="custom-pagination-dv">
      <GridPagination />
    </Box>
  </GridFooterContainer>
);


export const getUrlName = (visitedUrl) => {
  const url = visitedUrl.replace(/\/$/, '/')

  if (url === '/register/') return 'Register'
  if (url === '/custom-login/') return 'Login'
  if (url === '/logout/') return 'Logout'
  if (url === '/forgotpassword/') return 'Forgot Password Accessed'

  if (url === '/dashboards/analytics/') return 'Dashboard Accessed'
  if (url === '/product-category-dashboard/') return 'Product Category Dashboard Accessed'
  if (url === '/national-account-dashboard/') return 'National Account Dashboard Accessed'

  if (url === '/products/') return 'Products Accessed'
  if (url === '/tray-minder/') return 'TrayMinder Accessed'
  if (url === '/settings/tray-minders/') return 'TrayMinder Accessed'

  if (url === '/sales/bill-facility/') return 'Sales / Create New Order'
  if (url === '/bill-facility-confirm/save-progress/')
    return 'Save Sales Order Progress'
  if (url === '/create-order/') return 'Sales Order Placed'

  if (url === '/sales/orders-without-po/') return 'Sales / Saved Order'
  if (url === '/orders-without-po/delete-order/')
    return 'Sales / Saved Order Deleted'

  if (url.includes('order-preview')) return 'Sales Order Preview'
  if (url.includes('fusion-so-estimate')) return 'Sales Order Estimate Viewed'

  if (url === '/sales/orders-with-po/') return 'Sales / Submitted Order'
  if (url === '/sales/override-requests/') return 'Sales / Override Requests'

  if (url === '/restock-request-inventory/')
    return 'Order Restocks Accessed'

  if (url === '/orders-with-po/duplicate-order/')
    return 'Made Duplicate Order'

  if (url === '/orders-with-po/export-sales-order/')
    return 'Export Sales Order'

  if (url === '/request-inventory/')
    return 'Inventory / Create New Order'

  if (
    url === '/request-inventory/save-progress/' ||
    url === '/request-inventory-confirmation/save-progress/'
  ) {
    return 'Save Inventory Order Progress'
  }

  if (url === '/request-inventory-confirmation/place-order/')
    return 'Inventory Order Placed'

  if (url === '/inventory/saved-orders/')
    return 'Inventory / Saved Order'

  if (url === '/inventory/saved-orders/delete/')
    return 'Inventory / Saved Order Deleted'

  if (url === '/inventory/edit-order/')
    return 'Inventory / Edit Order'

  if (url === '/inventory/submitted-orders/')
    return 'Inventory / Submitted Order'

  if (url === '/inventory/submitted-orders/ship-tracking/')
    return 'Inventory / Ship Tracking Accessed'

  if (url === '/report/sales/sales-commission-summary/')
    return 'Sales Commission Summary'

  if (url === '/report/sales/sales-order-summary/')
    return 'Sales Order Summary'

  if (url === '/report/itemized-sales/')
    return 'Itemized Sales'

  if (url === '/report/inventory/available-for-sales/')
    return 'Inventory Available For Sale'

  if (url === '/reports/royalty-report/')
    return 'Royalty Report Accessed'

  if (url === '/reports/training-report/')
    return 'Training Report Accessed'

  if (url === '/report/sales-orders-with-pricing/')
    return 'Sales Order With Pricing'

  if (url === '/report/sales-orders-without-pricing/')
    return 'Sales Order Without Pricing'

  if (url === '/myteam/mydistributors/')
    return 'My Distributor'

  if (url === '/myteam/delete-distributor/')
    return 'My Distributor / Delete Distributor'

  if (url === '/settings/user-action/login-as/')
    return 'Loginas'

  if (
    url === '/settings/check-user-invitation/' ||
    url === '/settings/resend-user-invite_email/'
  ) {
    return 'Invite New Member'
  }

  if (url === '/my-doctors/')
    return 'My Doctors Accessed'

  if (url === '/myteam/myfacilities/')
    return 'My Facilities Accessed'

  if (url === '/myteam/myfacilities/')
    return 'My Facilities / Added New Facility'

  if (url === '/myteam/edit-facility/')
    return 'Edit Facility'

  if (url === '/myteam/edit-facility/')
    return 'Edit Facility / Facility Update Request'

  if (url === '/myteam/close-facility/')
    return 'Closed Facility'

  if (url === '/forms/')
    return 'Forms Accessed'

  if (url === '/resource-center/')
    return 'Resource Center Accessed'

  if (url === '/settings/announcement/')
    return 'General Settings / Announcement Accessed'

  if (url === '/dashboard/talentLms-login/')
    return 'Training Portal Accessed'

  if (url === '/training-report/')
    return 'Training Report Accessed'

  return 'Unknown'
}



export const logUserActivity = async ({
  url_name,
  token
}) => {
  try {
    const formData = new FormData()
    formData.append('url_name', url_name)


    await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/user-activity-log/`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    )
  } catch (error) {
    console.error('User activity log failed', error)
  }
}


