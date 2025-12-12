import { useContext } from 'react'
import { DivisionContext } from 'src/context/settings/DivisionContext'

export const useDivisions = () => useContext(DivisionContext)
