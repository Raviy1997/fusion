import { useContext } from 'react'
import { MyDistributorContext } from 'src/context/myTeam/MyDistributor'

export const useMyDistributors = () => useContext(MyDistributorContext)
