import { useContext } from 'react'
import { AnnouncementContext } from 'src/context/settings/AnnouncementContext'

export const useAnnouncementAuth = () => useContext(AnnouncementContext)
