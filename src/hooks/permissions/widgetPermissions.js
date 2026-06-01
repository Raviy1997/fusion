import { useContext } from 'react'
import { PermissionsContext } from 'src/context/permissions/PermissionsContext'

export const useWidgetPermissions = () => useContext(PermissionsContext)
