import { useContext } from 'react'
import { SmsContext } from 'src/context/settings/SmsContext'

export const useSms = () => useContext(SmsContext)
