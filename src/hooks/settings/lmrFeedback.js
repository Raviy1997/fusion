import { useContext } from 'react'
import { LMRFeedbackContext } from 'src/context/settings/LMRFeedbackContext'

export const feedback = () => useContext(LMRFeedbackContext)
