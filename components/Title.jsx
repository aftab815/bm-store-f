'use client'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

const Title = ({ title, description, visibleButton = true, href = '' }) => {

    return (
        <div className='flex flex-col items-center'>
            <h2 className='text-2xl font-semibold text-slate-800'>{title}</h2>
            <div className='mt-2 flex items-center gap-5 text-sm text-slate-600'>
                <p className='max-w-lg text-center'>{description}</p>
                {visibleButton && <Link href={href} className='flex shrink-0 items-center gap-1 text-green-600 hover:text-green-800'>View more <ArrowRight size={14} /></Link>}
            </div>
        </div>
    )
}

export default Title
