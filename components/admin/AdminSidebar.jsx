'use client'

import { usePathname } from "next/navigation"
import Link from "next/link"
import { ArrowUpRight, Boxes, Clock3, LayoutDashboard, Package, ShoppingBag, Store } from "lucide-react"

const links = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
]

export default function AdminSidebar() {
    const pathname = usePathname()
    return (
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-7 lg:block">
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Manage store</p>
            <nav className="space-y-1">
                {links.map(({ name, href, icon: Icon }) => {
                    const active = href === "/admin" ? pathname === href : pathname.startsWith(href)
                    return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? "bg-slate-900 font-medium text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>
                        <Icon size={18} />{name}{active && <span className="ml-auto size-1.5 rounded-full bg-green-400" />}
                    </Link>
                })}
            </nav>
            <div className="my-7 border-t border-slate-100" />
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Storefront</p>
            <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"><Store size={18} /> Open website <ArrowUpRight className="ml-auto" size={15} /></Link>
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-slate-800"><Boxes size={17} /><span className="text-sm font-semibold">More stores</span></div>
                <p className="text-xs leading-5 text-slate-500">Multi-store approvals and seller accounts can be added as a separate phase.</p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200"><Clock3 size={12} /> Planned for later</div>
            </div>
            <div className="mt-8 rounded-2xl bg-[#f3f7f4] px-4 py-4">
                <p className="text-xs font-medium text-slate-800">Your store, your control</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Products and orders are managed from this dashboard.</p>
            </div>
        </aside>
    )
}
