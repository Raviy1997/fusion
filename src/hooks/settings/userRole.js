import { useContext } from 'react'
import { UserRoleContext } from 'src/context/settings/UserRoleContext'

export const userRoles = () => useContext(UserRoleContext)
