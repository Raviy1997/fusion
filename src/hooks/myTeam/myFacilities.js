import { useContext } from 'react'
import { MyFacilitiesContext } from 'src/context/myTeam/MyFacilities'

export const useMyFacilities = () => useContext(MyFacilitiesContext)
