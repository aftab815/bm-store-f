'use client'

import Link from "next/link"
import { ArrowDownRight, ArrowRight, ArrowUpRight, CircleDollarSign, ClipboardList, Package, ShoppingBag, Sparkles } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import { getAdminOrders, getAdminProducts, isSupabaseConfigured } from "@/lib/admin-data"

const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
const money = (value) => `${currency}${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const orderTotal = (order) => Number(order.total || 0)
const orderDate = (order) => order.created_at || order.createdAt

export default function AdminDashboard() {
    const [products, setProducts] = useState([])
    const [orders, setOrders] = useState([])
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async () => {
        try {
            setError("")
            const [productRows, orderRows] = await Promise.all([getAdminProducts(), getAdminOrders()])
            setProducts(productRows)
            setOrders(orderRows)
        } catch (e) { setError(e.message || "Dashboard data could not be loaded. Please try again.") }
        finally { setLoading(false) }
    }, [])

    useEffect(() => {
        refresh()
        const interval = window.setInterval(refresh, 30000)
        return () => window.clearInterval(interval)
    }, [refresh])

    const activeProducts = products.filter((product) => product.inStock).length
    const newOrders = orders.filter((order) => ["new", "ORDER_PLACED"].includes(order.status)).length
    const revenue = orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + orderTotal(order), 0)
    const metrics = [
        { label: "Total orders", value: orders.length, detail: `${newOrders} need attention`, icon: ShoppingBag, accent: "bg-emerald-50 text-emerald-700" },
        { label: "Gross sales", value: money(revenue), detail: "Based on placed orders", icon: CircleDollarSign, accent: "bg-blue-50 text-blue-700" },
        { label: "Products live", value: activeProducts, detail: `${products.length - activeProducts} out of stock`, icon: Package, accent: "bg-amber-50 text-amber-700" },
        { label: "Awaiting action", value: newOrders, detail: "New customer orders", icon: ClipboardList, accent: "bg-violet-50 text-violet-700" },
    ]

    const sourceCounts = orders.reduce((counts, order) => {
        const source = order.source || "direct"
        counts[source] = (counts[source] || 0) + 1
        return counts
    }, {})
    const sources = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1]).slice(0, 4)
    const latestOrders = orders.slice(0, 5)

    return (
        <div className="mx-auto max-w-6xl space-y-7 pb-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.17em] text-green-700"><Sparkles size={14} /> Store overview</p>
                    <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Good to see you.</h1>
                    <p className="mt-2 text-sm text-slate-500">Yahan se apne products aur customer orders manage karein.</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">View orders <ArrowRight size={15} /></Link>
                    <Link href="/admin/products" className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800">Add product <ArrowUpRight size={15} /></Link>
                </div>
            </div>

            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map(({ label, value, detail, icon: Icon, accent }) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
                    <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-xl p-2.5 ${accent}`}><Icon size={18} /></span></div>
                    <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">{loading ? "—" : value}</p>
                    <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
                </article>)}
            </section>

            <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-5 flex items-start justify-between gap-3">
                        <div><h2 className="font-semibold text-slate-900">Orders over time</h2><p className="mt-1 text-xs text-slate-500">Order count by day</p></div>
                        <span className="rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-500">All time</span>
                    </div>
                    <OrdersAreaChart allOrders={orders} />
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between"><div><h2 className="font-semibold text-slate-900">Where orders came from</h2><p className="mt-1 text-xs text-slate-500">Traffic source captured at checkout</p></div><ArrowDownRight className="text-slate-400" size={18} /></div>
                    {sources.length ? <div className="mt-6 space-y-4">{sources.map(([source, count]) => <div key={source}>
                        <div className="mb-1.5 flex justify-between text-sm"><span className="truncate pr-3 text-slate-700">{source}</span><span className="font-medium text-slate-900">{count}</span></div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-green-600" style={{ width: `${Math.max(8, (count / orders.length) * 100)}%` }} /></div>
                    </div>)}</div> : <div className="mt-7 rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-500">Abhi koi order record nahi. Customer order place karega to source yahan nazar aayega.</div>}
                    {orders.length > 0 && <p className="mt-5 text-xs leading-5 text-slate-400">Referral domain aur UTM source save hote hain. Direct visits ko “direct” label milta hai.</p>}
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
                    <div><h2 className="font-semibold text-slate-900">Recent orders</h2><p className="mt-1 text-xs text-slate-500">Latest customer activity</p></div>
                    <Link href="/admin/orders" className="text-sm font-medium text-green-700 hover:text-green-800">All orders <ArrowRight className="ml-1 inline" size={14} /></Link>
                </div>
                {latestOrders.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-3 font-medium">Order</th><th className="px-6 py-3 font-medium">Customer</th><th className="px-6 py-3 font-medium">Source</th><th className="px-6 py-3 font-medium">Status</th><th className="px-6 py-3 text-right font-medium">Total</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{latestOrders.map((order) => <tr key={order.id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4 font-medium text-slate-900">{order.order_number || `#${order.id.slice(0, 8)}`}</td><td className="px-6 py-4 text-slate-700">{order.customer_name || order.user?.name || "Customer"}</td><td className="px-6 py-4 text-slate-500">{order.source || "direct"}</td>
                        <td className="px-6 py-4"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium capitalize text-emerald-700">{String(order.status).replaceAll("_", " ")}</span></td><td className="px-6 py-4 text-right font-medium text-slate-900">{money(orderTotal(order))}</td>
                    </tr>)}</tbody>
                </table></div> : <div className="px-6 py-12 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><ShoppingBag size={21} /></div><p className="mt-4 font-medium text-slate-800">Your orders will show here</p><p className="mt-1 text-sm text-slate-500">Orders placed through the storefront appear in this list.</p></div>}
            </section>

            {!isSupabaseConfigured() && <p className="text-center text-xs text-slate-400">Preview data sirf isi browser mein save hota hai; Supabase connect hone par data aapke database mein save hoga.</p>}
        </div>
    )
}
