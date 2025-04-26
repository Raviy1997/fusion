import { useContext } from 'react'
import { UsersContext } from 'src/context/settings/UsersContext'

export const useUsers = () => useContext(UsersContext)
