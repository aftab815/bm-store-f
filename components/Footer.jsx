import Link from "next/link";
import { ArrowUpRight, Instagram, Mail } from "lucide-react";

const groups = [
    { title: "Shop", links: [["All products", "/shop"], ["Women's clothing", "/shop?category=Women%27s%20Clothing"], ["Men's clothing", "/shop?category=Men%27s%20Clothing"], ["Accessories", "/shop?category=Accessories"]] },
    { title: "BM Solicitor", links: [["Our story", "/about"], ["Contact us", "/contact"], ["Track an order", "/orders"], ["Seller accounts", "/create-store"]] },
    { title: "Customer care", links: [["Returns & refunds", "/returns"], ["Shipping", "/shipping"], ["Privacy", "/privacy"], ["Terms of service", "/terms"], ["Cookie policy", "/cookies"]] },
];

export default function Footer() {
    return <footer className="border-t border-slate-200 bg-[#fbfcfa] px-6">
        <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-9 py-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1.2fr] lg:gap-x-12">
            <div className="flex flex-col items-start">
                <Link href="/" aria-label="BM Solicitor home"><img src="/bm-solicitor-logo.png" alt="BM Solicitor" className="h-16 w-24 object-contain object-left" /></Link>
                <p className="mt-3 max-w-xs text-sm leading-6 text-slate-600">A considered edit of fashion and everyday essentials, brought to you by BM Solicitor LLC.</p>
                <p className="mt-3 text-xs font-semibold tracking-wide text-slate-800">BM SOLICITOR LLC</p>
                <div className="mt-4 flex items-center gap-2">
                    <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:border-emerald-700 hover:text-emerald-800">f</a>
                    <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-700 hover:text-emerald-800"><Instagram size={16} /></a>
                    <a href="https://twitter.com/" target="_blank" rel="noreferrer" aria-label="X / Twitter" className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:border-emerald-700 hover:text-emerald-800">𝕏</a>
                    <a href="mailto:info@bmsolicitor.co" aria-label="Email BM Solicitor" className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-emerald-700 hover:text-emerald-800"><Mail size={16} /></a>
                </div>
            </div>
            {groups.map((group) => <nav key={group.title} aria-label={group.title} className="pt-1"><h2 className="mb-4 flex h-16 items-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-900">{group.title}</h2><ul className="space-y-3">{group.links.map(([label, href]) => <li key={href}><Link href={href} className="text-sm leading-5 text-slate-600 transition hover:text-emerald-800">{label}</Link></li>)}</ul></nav>)}
        </div>
        <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-slate-200/80 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} BM Solicitor LLC. All rights reserved.</p><a href="mailto:info@bmsolicitor.co" className="inline-flex items-center gap-1 hover:text-emerald-800">info@bmsolicitor.co <ArrowUpRight size={12} /></a></div>
    </footer>;
}
