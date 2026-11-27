'use client'

import Image from "next/image"
import Link from "next/link"
import { LogOut, Store } from "lucide-react"

export default function AdminNavbar({ preview, session, onLogout }) {
    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-4 sm:px-7 lg:px-10">
                <Link href="/admin" className="flex items-center gap-3" aria-label="BM Solicitor admin home">
                    <Image src="/bm-solicitor-logo.png" alt="BM Solicitor" width={54} height={54} className="h-12 w-12 object-contain" />
                    <div className="hidden sm:block">
                        <p className="font-semibold tracking-tight text-slate-900">BM Solicitor</p>
                        <p className="text-xs text-slate-500">Store administration</p>
                    </div>
                </Link>
                <div className="flex items-center gap-3 sm:gap-5">
                    <Link href="/" target="_blank" className="hidden items-center gap-2 text-sm text-slate-600 hover:text-slate-950 sm:flex">
                        <Store size={16} /> View storefront
                    </Link>
                    <div className="hidden text-right md:block">
                        <p className="max-w-48 truncate text-sm font-medium text-slate-800">{preview ? "Preview admin" : session?.user?.email}</p>
                        <p className="text-xs text-slate-500">Single store</p>
                    </div>
                    {!preview && <button onClick={onLogout} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><LogOut size={15} /> <span className="hidden sm:inline">Log out</span></button>}
                </div>
            </div>
        </header>
    )
}
