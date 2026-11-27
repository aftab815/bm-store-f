'use client'
import { useEffect, useRef } from 'react'
import { Provider } from 'react-redux'
import { makeStore } from '../lib/store'
import { getProducts } from '@/lib/admin-data'
import { setProduct } from '@/lib/features/product/productSlice'

export default function StoreProvider({ children }) {
  const storeRef = useRef(undefined)
  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore()
  }

  useEffect(() => {
    getProducts()
      .then((products) => storeRef.current.dispatch(setProduct(products)))
      .catch((error) => console.error('Unable to load storefront products:', error));
  }, [])

  return <Provider store={storeRef.current}>{children}</Provider>
}
