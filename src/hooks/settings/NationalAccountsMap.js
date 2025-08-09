import { useContext } from 'react'
import { NationalAccountsMapContext } from 'src/context/settings/NationalAccountsMapContext'

export const useNationalAccounts = () => useContext(NationalAccountsMapContext)
