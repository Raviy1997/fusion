/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path')

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: true,
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: true,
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

    ]
  }
}