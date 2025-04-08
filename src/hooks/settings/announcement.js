import { useContext } from 'react'
import { AnnouncementContext } from 'src/context/settings/AnnouncementContext'

export const announcementAuth = () => useContext(AnnouncementContext)
