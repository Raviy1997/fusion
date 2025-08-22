import { useContext } from 'react'
import { DashboardAnalyticsContext } from 'src/context/dashboards/dashboardAnalyticsContext'

export const useDashboardAnalytics = () => useContext(DashboardAnalyticsContext)
