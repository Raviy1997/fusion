//src/hooks/settings/pricingRule.js

import { useContext } from 'react'
import { PricingRuleContext } from 'src/context/settings/PricingRuleContext'

export const pricingRule = () => useContext(PricingRuleContext)
