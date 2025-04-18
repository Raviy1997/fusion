import { useContext } from 'react'
import { FormsContext } from 'src/context/settings/FormsContext'

export const forms = () => useContext(FormsContext)
