import { useContext } from 'react'
import { NotificationContext } from 'src/context/settings/NotificationContext'

export const notification = () => useContext(NotificationContext)
