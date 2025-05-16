import { useContext } from 'react'
import { InventoryOrdersContext } from 'src/context/orders/inventoryOrders/inventoryOrdersContext'

export const useinventory = () => useContext(InventoryOrdersContext)
