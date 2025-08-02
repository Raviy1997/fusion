import { useContext } from 'react'
import { ProductCategoryDashboardContext } from 'src/context/dashboards/ProductCategoryDashboard'

export const useProductCategoryDashbords = () => useContext(ProductCategoryDashboardContext)
