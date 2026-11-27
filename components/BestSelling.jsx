'use client'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'

const BestSelling = () => {

    const displayQuantity = 8
    const products = useSelector(state => state.product.list)

    return (
        <div className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Best Selling' description={`Showing ${products.length < displayQuantity ? products.length : displayQuantity} of ${products.length} products`} href='/shop' />
            {products.length ? <div className='mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-8'>
                {products.slice().sort((a, b) => (b.rating?.length || 0) - (a.rating?.length || 0)).slice(0, displayQuantity).map((product, index) => (
                    <ProductCard key={product.id || index} product={product} ratingOverride={[5, 4, 3, 5, 4, 3.5, 5, 4][index]} />
                ))}
            </div> : <p className='mt-10 rounded-2xl bg-slate-50 px-5 py-10 text-center text-sm text-slate-500'>The collection is being prepared. Check back soon.</p>}
        </div>
    )
}

export default BestSelling
