import { useContext } from 'react'
import { DistributorsContext } from 'src/context/settings/DistributorsContext'

export const useDistributors = () => useContext(DistributorsContext)
