import Link from "next/link"
import { ArrowRight, Store } from "lucide-react"

export default function CreateStore() {
    return <main className="mx-5 flex min-h-[65vh] items-center justify-center py-16 sm:mx-6">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><Store size={24} /></div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.17em] text-green-700">Coming later</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Multi-store seller accounts</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">BM Solicitor is currently a single-store website. Products and orders are managed directly by the store owner. Seller applications will be added as a separate feature later.</p>
            <Link href="/shop" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800">Browse the collection <ArrowRight size={15} /></Link>
        </section>
    </main>
}
