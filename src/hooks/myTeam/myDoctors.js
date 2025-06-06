import { useContext } from 'react'
import { MyDoctorsContext } from 'src/context/myTeam/MyDoctorsContext'

export const useMyDoctors = () => useContext(MyDoctorsContext)
