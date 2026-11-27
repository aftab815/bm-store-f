'use client'

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { LayoutDashboard, Package, ShoppingBag } from "lucide-react"
import Loading from "@/components/Loading"
import { getAdminSession, isAdminPreviewEnabled, logoutAdmin, verifyAdminSession } from "@/lib/admin-data"
import AdminNavbar from "./AdminNavbar"
import AdminSidebar from "./AdminSidebar"

export default function AdminLayout({ children }) {
    const pathname = usePathname()
    const router = useRouter()
    const [loading, setLoading] = useState(pathname !== "/admin/login")
    const [session, setSession] = useState(null)
    const [preview, setPreview] = useState(false)

    useEffect(() => {
        if (pathname === "/admin/login") return
        if (isAdminPreviewEnabled()) {
            setPreview(true)
            setLoading(false)
            return
        }
        verifyAdminSession().then((currentSession) => {
            if (!currentSession) {
                router.replace("/admin/login")
                return
            }
            setSession(currentSession || getAdminSession())
            setLoading(false)
        })
    }, [pathname, router])

    const handleLogout = () => {
        logoutAdmin()
        setSession(null)
        router.replace("/admin/login")
    }

    if (pathname === "/admin/login") return children
    if (loading) return <Loading />
    if (!preview && !session) return <Loading />

    return (
        <div className="min-h-screen bg-[#f7f8f7] text-slate-700">
            <AdminNavbar preview={preview} session={session} onLogout={handleLogout} />
            <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[1600px]">
                <AdminSidebar />
                <div className="min-w-0 flex-1">
                    <nav className="sticky top-[76px] z-20 flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2.5 lg:hidden">
                        {[["Overview", "/admin", LayoutDashboard], ["Products", "/admin/products", Package], ["Orders", "/admin/orders", ShoppingBag]].map(([label, href, Icon]) => <Link key={href} href={href} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${pathname === href || (href !== "/admin" && pathname.startsWith(href)) ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"}`}><Icon size={15} />{label}</Link>)}
                    </nav>
                    <main className="px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
                        {preview && (
                            <div className="mb-6 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                <span className="size-2 rounded-full bg-amber-500" />
                                Local preview is active. Changes are saved only in this browser.
                            </div>
                        )}
                        {children}
                    </main>
                </div>
            </div>
        </div>
    )
}
