import { useContext } from 'react'
import { CapCodesContext } from 'src/context/settings/CapCodesContext'

export const useCapCodes = () => useContext(CapCodesContext)
