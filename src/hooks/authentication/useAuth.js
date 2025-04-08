import { useContext } from 'react'
import { AuthContext } from 'src/context/authentication/AuthContext'

export const useAuth = () => useContext(AuthContext)
