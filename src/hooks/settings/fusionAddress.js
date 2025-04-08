import { useContext } from 'react'
import { FusionAddressContext } from 'src/context/settings/FusionAddressContext'

export const fusionAddress = () => useContext(FusionAddressContext)
