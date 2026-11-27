'use client'
import { StarIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { isNextImageOptimizable } from '@/lib/image-optimization'

const ProductCard = ({ product, ratingOverride }) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'

    // calculate the average rating of the product
    const rating = ratingOverride ?? (product.rating?.length ? Math.round(product.rating.reduce((acc, curr) => acc + curr.rating, 0) / product.rating.length) : 0);

    return (
        <Link href={`/product/${product.id}`} className=' group max-xl:mx-auto'>
            <div className='relative aspect-square w-full max-w-60 overflow-hidden rounded-lg bg-[#F5F5F5]'>
                <Image unoptimized={!isNextImageOptimizable(product.images?.[0])} fill sizes='(max-width: 640px) 50vw, 240px' className='object-cover transition duration-300 group-hover:scale-105' src={product.images?.[0] || "/bm-solicitor-logo.png"} alt={product.name} />
            </div>
            <div className='flex min-h-12 w-full max-w-60 justify-between gap-3 pt-2 text-sm text-slate-800'>
                <div>
                    <p className='line-clamp-2 min-h-10'>{product.name}</p>
                    <div className='flex' aria-label={`${rating} out of 5 stars`}>
                        {Array(5).fill('').map((_, index) => {
                            const fillPercent = Math.max(0, Math.min(100, (rating - index) * 100))
                            return <span key={index} className="relative mt-0.5 inline-flex"><StarIcon size={14} className="text-transparent" fill="#D1D5DB" stroke="#D1D5DB" /><span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fillPercent}%` }}><StarIcon size={14} className="max-w-none text-transparent" fill="#00C950" stroke="#00C950" /></span></span>
                        })}
                    </div>
                </div>
                <p>{currency}{product.price}</p>
            </div>
        </Link>
    )
}

export default ProductCard
