import { useContext } from 'react'
import { SyncCronsContext } from 'src/context/settings/SyncCronsContext'

export const useSyncCrons = () => useContext(SyncCronsContext)
