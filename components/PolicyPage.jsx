import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function PolicyPage({ eyebrow = "CUSTOMER CARE", title, intro, updated = "November 28, 2026", sections }) {
    return <main className="min-h-[65vh] bg-[#f7f8f5] px-5 py-10 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-6xl">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-emerald-800"><ArrowLeft size={15} /> Back to store</Link>
            <header className="mt-8 overflow-hidden rounded-[28px] bg-[#1e293b] px-7 py-10 text-white sm:px-12 sm:py-14"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9fe3b8]">{eyebrow} <span className="mx-2 text-white/35">/</span> BM SOLICITOR LLC</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">{intro}</p><p className="mt-6 text-xs text-slate-300">Last updated: {updated}</p></header>
            <div className="mt-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_270px]">
                <article className="space-y-2 rounded-[24px] border border-slate-200 bg-white px-6 py-3 sm:px-10">{sections.map((section, index) => <section key={section.title} className="border-b border-slate-100 py-6 last:border-0"><p className="text-xs font-semibold tracking-[0.12em] text-emerald-800">{String(index + 1).padStart(2, "0")}</p><h2 className="mt-2 text-lg font-semibold text-slate-900">{section.title}</h2>{section.body?.length > 0 && <div className="mt-2 space-y-3 text-sm leading-7 text-slate-600">{section.body.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>}{section.bullets && <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}</article>
                <aside className="h-fit rounded-[24px] bg-[#e8f5eb] p-6"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-900">Need a hand?</p><p className="mt-3 text-sm leading-6 text-slate-700">If you have a question about this policy, our team can help.</p><a href="mailto:info@bmsolicitor.co" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-900 hover:underline">Email BM Solicitor <ArrowUpRight size={14} /></a></aside>
            </div>
        </div>
    </main>;
}
