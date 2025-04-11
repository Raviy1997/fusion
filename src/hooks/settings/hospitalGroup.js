import { useContext } from 'react'
import { HospitalGroupContext } from 'src/context/settings/HospitalGroupContext'

export const hospitalGroup = () => useContext(HospitalGroupContext)
