'use client'
import Link from "next/link"
import Image from "next/image"

const StoreNavbar = () => {


    return (
        <div className="flex items-center justify-between px-12 py-3 border-b border-slate-200 transition-all">
            <Link href="/" aria-label="BM Solicitor home">
                <Image src="/bm-solicitor-logo.png" alt="BM Solicitor" width={64} height={64} className="h-14 w-14 object-contain" />
            </Link>
            <div className="flex items-center gap-3">
                <p>BM Solicitor Store</p>
            </div>
        </div>
    )
}

export default StoreNavbar
