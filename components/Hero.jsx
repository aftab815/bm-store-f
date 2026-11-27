'use client'

import { ArrowRight, Gem, Shirt } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { assets } from '@/assets/assets'
import CategoriesMarquee from './CategoriesMarquee'

export default function Hero() {
    return <div className='mx-5 sm:mx-6'>
        <div className='mx-auto my-7 grid max-w-[1500px] gap-5 xl:grid-cols-[2.05fr_0.95fr]'>
            <Link href='/shop?category=Women%27s%20Clothing' aria-label="Explore women's clothing" className='group relative isolate flex min-h-[378px] overflow-hidden rounded-[30px] bg-[#b6f4ce] px-6 py-9 transition hover:shadow-lg sm:min-h-[434px] sm:px-16 sm:py-12'>
                <div className='relative z-10 flex max-w-xl flex-col items-start justify-center'>
                    <p className='mb-5 rounded-full border border-emerald-900/10 bg-[#7cebad] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-900'>BM Solicitor · New collection</p>
                    <h1 className='text-4xl font-semibold leading-[1.08] tracking-tight text-[#33485f] sm:text-6xl xl:text-7xl'>Timeless pieces.<br /><span className='bg-gradient-to-r from-[#496c70] to-[#83ce62] bg-clip-text text-transparent'>Your own style.</span></h1>
                    <p className='mt-5 max-w-sm text-sm leading-6 text-[#41586a] sm:text-base'>Discover a considered collection of clothing, accessories and everyday favourites.</p>
                    <span className='mt-8 inline-flex items-center gap-2 rounded-xl bg-[#1e293b] px-6 py-3.5 text-sm font-medium text-white transition group-hover:bg-slate-700'>Shop women&apos;s collection <ArrowRight size={16} /></span>
                </div>
                <div className='pointer-events-none absolute -right-14 -top-20 -z-10 size-[340px] rounded-full bg-[#8ceba9]/75 blur-[1px] sm:right-8 sm:top-10 sm:size-[470px]' />
                <div className='pointer-events-none absolute bottom-0 right-0 flex h-full items-end opacity-95 transition duration-500 group-hover:scale-[1.03] sm:right-10'>
                    <Image src={assets.hero_model_img} alt='' width={308} height={350} className='mb-0 h-[238px] w-auto object-contain object-bottom sm:h-[350px] xl:h-[385px]' priority />
                </div>
            </Link>
            <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-1'>
                <Link href='/shop?category=Accessories' className='group relative flex min-h-[134px] items-center justify-between overflow-hidden rounded-[26px] bg-[#ffd5a7] p-6 transition hover:shadow-md sm:min-h-[157px] xl:p-8'>
                    <div className='relative z-10'><span className='flex size-10 items-center justify-center rounded-xl bg-white/80 text-slate-800'><Shirt size={19} /></span><p className='mt-4 text-2xl font-medium tracking-tight text-slate-900'>Accessories</p><p className='mt-1 text-sm text-slate-600'>Explore the collection <ArrowRight className='ml-1 inline transition group-hover:translate-x-1' size={14} /></p></div>
                    <Image src={assets.hero_product_img1} alt='' width={130} height={130} className='h-28 w-28 object-contain transition duration-500 group-hover:scale-110 sm:h-32 sm:w-32' />
                </Link>
                <Link href='/shop?category=Watches' className='group relative flex min-h-[134px] items-center justify-between overflow-hidden rounded-[26px] bg-[#bfd8ff] p-6 transition hover:shadow-md sm:min-h-[157px] xl:p-8'>
                    <div className='relative z-10'><span className='flex size-10 items-center justify-center rounded-xl bg-white/80 text-green-800'><Gem size={19} /></span><p className='mt-4 text-2xl font-medium tracking-tight text-slate-900'>Watches</p><p className='mt-1 text-sm text-slate-600'>Find your finishing touch <ArrowRight className='ml-1 inline transition group-hover:translate-x-1' size={14} /></p></div>
                    <Image src={assets.hero_product_img2} alt='' width={130} height={130} className='h-28 w-28 object-contain transition duration-500 group-hover:scale-110 sm:h-32 sm:w-32' />
                </Link>
            </div>
        </div>
        <CategoriesMarquee />
    </div>
}
