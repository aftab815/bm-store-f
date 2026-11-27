'use client'

import { ArrowUpRight, ChevronDown, MapPin, Package, RefreshCw, Search, ShoppingBag, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import { getAdminOrders, isSupabaseConfigured, updateOrderStatus } from "@/lib/admin-data"

const statuses = ["new", "processing", "shipped", "delivered", "cancelled"]
const labels = { new: "New", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" }
const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
const statusStyles = {
    new: "bg-amber-50 text-amber-800 ring-amber-200", processing: "bg-blue-50 text-blue-800 ring-blue-200",
    shipped: "bg-violet-50 text-violet-800 ring-violet-200", delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
}
const orderNumber = (order) => order.order_number || `BM-${String(order.id).slice(0, 8).toUpperCase()}`
const dateValue = (order) => order.created_at || order.createdAt
const lineItems = (order) => order.order_items || order.items || []
const itemName = (item) => item.product_snapshot?.name || item.product_name || item.product?.name || "Product"
const itemImage = (item) => item.product_snapshot?.image_url || item.image_url || item.product?.images?.[0] || "/bm-solicitor-logo.png"

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeStatus, setActiveStatus] = useState("all")
    const [search, setSearch] = useState("")
    const [selected, setSelected] = useState(null)

    const refresh = useCallback(async () => {
        try { setOrders(await getAdminOrders()) }
        catch (error) { toast.error(error.message || "Orders could not be loaded. Please try again.") }
        finally { setLoading(false) }
    }, [])
    useEffect(() => {
        refresh()
        const interval = window.setInterval(refresh, 30000)
        return () => window.clearInterval(interval)
    }, [refresh])

    const changeStatus = async (order, status) => {
        try { const next = await updateOrderStatus(order.id, status); setOrders(next); setSelected(next.find((item) => item.id === order.id) || { ...order, status }); toast.success(`Order marked as ${labels[status].toLowerCase()}.`) }
        catch (error) { toast.error(error.message || "Order status could not be updated. Please try again.") }
    }

    const counts = { all: orders.length, ...Object.fromEntries(statuses.map((status) => [status, orders.filter((order) => order.status === status).length])) }
    const shown = orders.filter((order) => {
        const matchStatus = activeStatus === "all" || order.status === activeStatus
        const matchText = `${orderNumber(order)} ${order.customer_name || ""} ${order.customer_email || ""} ${order.source || ""}`.toLowerCase().includes(search.toLowerCase())
        return matchStatus && matchText
    })

    return <div className="mx-auto max-w-6xl space-y-6 pb-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.17em] text-green-700">Fulfillment</p><h1 className="text-3xl font-semibold tracking-tight text-slate-950">Orders</h1><p className="mt-2 text-sm text-slate-500">Customer ka order, contact, items, delivery address aur source check karein.</p></div>
                <div className="flex items-center gap-2"><button onClick={() => { setLoading(true); refresh() }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"><RefreshCw size={15} /> Refresh</button><div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm"><span className="font-semibold text-slate-950">{orders.length}</span><span className="ml-2 text-slate-500">total orders</span></div></div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap gap-2">{[{ key: "all", label: "All orders" }, ...statuses.map((key) => ({ key, label: labels[key] }))].map(({ key, label }) => <button key={key} onClick={() => setActiveStatus(key)} className={`rounded-full px-3 py-2 text-xs font-medium transition ${activeStatus === key ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{label}<span className={`ml-2 ${activeStatus === key ? "text-slate-300" : "text-slate-400"}`}>{counts[key] || 0}</span></button>)}</div>
                <label className="mt-4 flex max-w-sm items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-500"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order number, customer or source" className="w-full outline-none" /></label>
            </div>
            {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading orders…</div> : shown.length ? <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-3 font-medium">Order</th><th className="px-6 py-3 font-medium">Customer</th><th className="px-6 py-3 font-medium">Items</th><th className="px-6 py-3 font-medium">Source</th><th className="px-6 py-3 font-medium">Status</th><th className="px-6 py-3 font-medium">Date</th><th className="px-6 py-3 text-right font-medium">Total</th></tr></thead>
                <tbody className="divide-y divide-slate-100">{shown.map((order) => <tr key={order.id} className="cursor-pointer hover:bg-slate-50/70" onClick={() => setSelected(order)}>
                    <td className="px-6 py-4"><p className="font-semibold text-slate-900">{orderNumber(order)}</p><p className="mt-1 text-xs text-slate-400">{order.payment_method || "COD"} · {order.payment_status || "unpaid"}</p></td>
                    <td className="px-6 py-4"><p className="font-medium text-slate-800">{order.customer_name || "Customer"}</p><p className="mt-1 text-xs text-slate-500">{order.customer_email || ""}</p></td>
                    <td className="px-6 py-4 text-slate-600">{lineItems(order).reduce((total, item) => total + Number(item.quantity || 0), 0)} item(s)</td><td className="max-w-40 truncate px-6 py-4 text-slate-500" title={order.referrer}>{order.source || "direct"}</td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}><label className="relative inline-flex items-center"><select value={order.status} onChange={(e) => changeStatus(order, e.target.value)} className={`appearance-none rounded-full py-1.5 pl-3 pr-7 text-xs font-medium capitalize ring-1 outline-none ${statusStyles[order.status] || statusStyles.new}`}>{statuses.map((status) => <option key={status} value={status}>{labels[status]}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-2" /></label></td>
                    <td className="px-6 py-4 text-xs text-slate-500">{dateValue(order) ? new Date(dateValue(order)).toLocaleString() : "—"}</td><td className="px-6 py-4 text-right font-semibold text-slate-900">{currency}{Number(order.total || 0).toLocaleString()}</td>
                </tr>)}</tbody>
            </table></div> : <div className="px-6 py-14 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><ShoppingBag size={22} /></div><p className="mt-4 font-medium text-slate-800">{orders.length ? "No orders match this filter" : "No orders yet"}</p><p className="mt-1 text-sm text-slate-500">Customer storefront se pehla order aayega to yahan dikh jayega.</p></div>}
        </section>

        {!isSupabaseConfigured() && <p className="text-center text-xs text-slate-400">Local preview mein orders sirf isi browser mein save hote hain; live database ke liye Supabase connect karein.</p>}

        {selected && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px]" onClick={() => setSelected(null)}>
            <div className="my-5 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Order detail</p><h2 className="mt-2 text-2xl font-semibold text-slate-950">{orderNumber(selected)}</h2><p className="mt-1 text-sm text-slate-500">{dateValue(selected) ? new Date(dateValue(selected)).toLocaleString() : ""}</p></div><button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button></div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 p-4"><h3 className="text-sm font-semibold text-slate-900">Customer</h3><p className="mt-3 text-sm text-slate-800">{selected.customer_name}</p><a className="mt-1 block text-sm text-slate-600 hover:text-green-700" href={`mailto:${selected.customer_email}`}>{selected.customer_email}</a><a className="mt-1 block text-sm text-slate-600 hover:text-green-700" href={`tel:${selected.customer_phone}`}>{selected.customer_phone}</a></section>
                    <section className="rounded-2xl border border-slate-200 p-4"><h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><MapPin size={16} /> Delivery address</h3><p className="mt-3 text-sm leading-6 text-slate-600">{[selected.address?.street, selected.address?.city, selected.address?.state, selected.address?.zip, selected.address?.country].filter(Boolean).join(", ") || "Address not provided"}</p></section>
                </div>
                <section className="mt-4 rounded-2xl border border-slate-200 p-4"><h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Package size={16} /> Items ordered</h3><div className="mt-3 divide-y divide-slate-100">{lineItems(selected).map((item, index) => <div key={item.id || index} className="flex items-center gap-3 py-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 p-1"><img src={itemImage(item)} alt={itemName(item)} className="size-full object-contain" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{itemName(item)}</p><p className="mt-0.5 text-xs text-slate-500">Qty {item.quantity} · {currency}{Number(item.unit_price || item.price || 0).toLocaleString()} each</p></div><p className="text-sm font-semibold text-slate-900">{currency}{(Number(item.unit_price || item.price || 0) * Number(item.quantity || 0)).toLocaleString()}</p></div>)}</div><div className="mt-2 flex justify-between border-t border-slate-100 pt-3 text-sm"><span className="text-slate-500">Order total · {selected.payment_method || "COD"}</span><span className="font-semibold text-slate-950">{currency}{Number(selected.total || 0).toLocaleString()}</span></div></section>
                <section className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2"><p><span className="text-slate-500">Traffic source:</span> <strong className="font-medium text-slate-800">{selected.source || "direct"}</strong></p><p className="flex min-w-0 items-center gap-1"><span className="shrink-0 text-slate-500">Referrer:</span><a href={selected.referrer?.startsWith("http") ? selected.referrer : undefined} target="_blank" rel="noreferrer" className="truncate font-medium text-slate-800 hover:text-green-700">{selected.referrer || "direct"} {selected.referrer?.startsWith("http") && <ArrowUpRight className="inline" size={13} />}</a></p><p><span className="text-slate-500">Landing page:</span> <strong className="font-medium text-slate-800">{selected.landing_page || "/"}</strong></p><p><span className="text-slate-500">Payment:</span> <strong className="font-medium text-slate-800">{selected.payment_status || "unpaid"}</strong></p></section>
                <div className="mt-5 flex items-center justify-between gap-3"><p className="text-xs text-slate-500">Update delivery progress</p><select value={selected.status} onChange={(e) => changeStatus(selected, e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-slate-400">{statuses.map((status) => <option key={status} value={status}>{labels[status]}</option>)}</select></div>
            </div>
        </div>}
    </div>
}
