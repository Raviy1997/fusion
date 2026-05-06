import { useContext } from 'react'
import { CycleCountContext } from 'src/context/settings/CycleCountContext'

export const useCycleCount = () => useContext(CycleCountContext)
