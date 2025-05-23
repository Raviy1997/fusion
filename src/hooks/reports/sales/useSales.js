import { useContext } from 'react'
import { SalesReportContext } from 'src/context/reports/sales/salesReportsContext'

export const useSalesReports = () => useContext(SalesReportContext)
