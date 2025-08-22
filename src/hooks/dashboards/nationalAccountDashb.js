import { useContext } from 'react'
import { NationalAccountDashboardContext } from 'src/context/dashboards/NationalAccountDashboardContext'

export const useNationalAccountDashboards = () => useContext(NationalAccountDashboardContext)
