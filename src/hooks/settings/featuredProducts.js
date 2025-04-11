import { useContext } from 'react'
import { FeaturedProductsContext } from 'src/context/settings/FeatureProductsContext'

export const featuredProducts = () => useContext(FeaturedProductsContext)
