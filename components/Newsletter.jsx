'use client'

import { useState } from 'react'

const Newsletter = () => {
    const [email, setEmail] = useState('')
    const subscribe = (event) => {
        event.preventDefault()
        const subject = encodeURIComponent('Newsletter subscription request')
        const body = encodeURIComponent(`Please add this email to the BM Solicitor newsletter: ${email}`)
        window.location.href = `mailto:info@bmsolicitor.co?subject=${subject}&body=${body}`
    }

    return <section className="mt-16 w-full overflow-hidden border-y border-amber-200/70 bg-[#ffd5a7] px-6 py-12 sm:mt-20 sm:px-12 sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 text-center lg:flex-row lg:justify-between lg:text-left">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">The BM Solicitor edit</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">A little style in your inbox.</h2><p className="mt-3 text-sm leading-6 text-slate-700 sm:text-base">Sign up for new arrivals, considered picks and occasional offers from BM Solicitor LLC.</p></div>
            <form onSubmit={subscribe} className="flex w-full max-w-xl rounded-full border border-white/80 bg-white/70 p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-emerald-700/20"><input className="min-w-0 flex-1 bg-transparent px-4 text-sm text-slate-900 outline-none placeholder:text-slate-500 sm:px-5" type="email" placeholder="Enter your email address" value={email} onChange={(event) => setEmail(event.target.value)} required aria-label="Email address" /><button className="shrink-0 rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700 sm:px-7" type="submit">Sign me up</button></form>
        </div>
    </section>
}

export default Newsletter
