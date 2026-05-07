/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path')

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: true,
  reactStrictMode: false,
  productionBrowserSourceMaps: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  compiler: {
    // Remove ALL console.* (log, warn, error, info, debug, etc.)
    // removeConsole: true
  },
  // output: 'export',
  webpack: config => {
    config.resolve.alias = {
      ...config.resolve.alias,
      apexcharts: path.resolve(__dirname, './node_modules/apexcharts-clevision')
    }

    return config
  },

  async rewrites() {
    return [
      {
        source: '/sales/orders-without-po',
        destination: '/sales/savedOrders',
      },
      {
        source: '/sales/edit-bill-facility/:path*',
        destination: '/sales/editCreateSalesOrder/:path*',
      },
      {
        source: '/sales/bill-facility',
        destination: '/sales/createSalesOrder',
      },
      {
        source: '/sales/override-requests',
        destination: '/sales/overrideRequests',
      },
      {
        source: '/sales/orders-with-po',
        destination: '/sales/submittedOrders',
      },
      {
        source: '/sales/bill-facility-confirm',
        destination: '/sales/billFacilityConfirm',
      },
      {
        source: '/sales/orders-without-po/add-po',
        destination: '/sales/addPo',
      },
      {
        source: '/my-doctors',
        destination: '/mydoctor',
      },
      {
        source: '/my-doctor/:id',
        destination: '/mydoctor/doctorDetail?id=:id',
      },
      {
        source: '/myteam/facilities/:id',
        destination: '/myteam/facilityDetail?id=:id',
      },
      {
        source: '/report/sales/sales-order-summary',
        destination: '/report/sales/salesOrderSummary',
      },
      {
        source: '/report/sales/sales-commission-summary',
        destination: '/report/sales/salesCommissionSummary',
      },
      {
        source: '/product-category-dashboard',
        destination: '/dashboards/productCategoryDashboard',
      },
      {
        source: '/national-account-dashboard',
        destination: '/dashboards/nationalAccountDashboard',
      },
      {
        source: '/',
        destination: '/dashboards/analytics',
      },
      {
        source: '/:param1/:param2',
        destination: '/confirm-password',
      },

      {
        source: '/inventory/saved-orders',
        destination: '/inventory/savedOrders',
      },
      {
        source: '/inventory/submitted-orders',
        destination: '/inventory/submittedOrders',
      },
      {
        source: '/request-inventory',
        destination: '/inventory/createInventoryOrder',
      },
      {
        source: '/report/inventory/available-for-sales',
        destination: '/report/inventory/availableForSale',
      },

      {
        source: '/report/sales-orders-with-pricing',
        destination: '/report/miscellaneous/salesOrderWithPricing',
      },
      {
        source: '/report/sales-orders-without-pricing',
        destination: '/report/miscellaneous/salesOrderWithoutPricing',
      },
      {
        source: '/reports/royalty-report',
        destination: '/report/miscellaneous/royaltyReport',
      },
      {
        source: '/report/itemized-sales',
        destination: '/report/sales/itemizedSales',
      },
      {
        source: '/resource-center',
        destination: '/resourceCenter',
      },
      {
        source: '/tray-minder',
        destination: '/trayMinder',
      },
      {
        source: '/reports/training-report',
        destination: '/report/miscellaneous/trainingReport',
      },

    ]
  }
}
