import { useContext } from 'react'
import { SalesOrdersContext } from 'src/context/orders/salesOrders/salesOrdersContext'

export const useBillFacility = () => useContext(SalesOrdersContext)
