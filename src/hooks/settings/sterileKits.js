import { useContext } from 'react'
import { SterileKitsContext } from 'src/context/settings/SterileKitsContext'

export const useSterileKits = () => useContext(SterileKitsContext)
