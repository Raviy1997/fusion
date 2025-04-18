import { useContext } from 'react'
import { ResourceCenterContext } from 'src/context/settings/ResourceCenterContext'

export const resourceCenter = () => useContext(ResourceCenterContext)
