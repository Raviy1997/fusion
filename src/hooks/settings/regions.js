import { useContext } from 'react'
import { RegionContext } from 'src/context/settings/RegionContext'

export const regions = () => useContext(RegionContext)
