'use client'

import Link from "next/link"
import { ArrowRight, PackageCheck, Truck } from "lucide-react"
import { useEffect, useState } from "react"
import { getCustomerOrders } from "@/lib/admin-data"

const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
const orderItems = (order) => order.order_items || order.items || []
const nameOf = (item) => item.product_snapshot?.name || item.product_name || item.product?.name || "Product"
const imageOf = (item) => item.product_snapshot?.image_url || item.image_url || item.product?.images?.[0] || "/bm-solicitor-logo.png"
const statusLabels = { new: "Order received", ORDER_PLACED: "Order received", processing: "Being prepared", PROCESSING: "Being prepared", shipped: "Shipped", SHIPPED: "Shipped", delivered: "Delivered", DELIVERED: "Delivered", cancelled: "Cancelled" }

export default function Orders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    useEffect(() => { getCustomerOrders().then(setOrders).catch((error) => console.error(error)).finally(() => setLoading(false)) }, [])

    return <div className="min-h-[70vh] px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Your account</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Order status</h1>
            <p className="mt-2 text-sm text-slate-500">Your recent orders and delivery progress.</p>
            {loading ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading orders…</div> : orders.length ? <div className="mt-7 space-y-5">{orders.map((order) => <article key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6"><div><p className="text-xs text-slate-500">Order number</p><p className="mt-1 font-semibold text-slate-900">{order.order_number || `BM-${String(order.id).slice(0, 8).toUpperCase()}`}</p></div><div className="flex items-center gap-2 text-sm"><span className="flex size-8 items-center justify-center rounded-full bg-green-100 text-green-800"><Truck size={16} /></span><span className="font-medium text-green-800">{statusLabels[order.status] || order.status}</span></div></div>
                <div className="divide-y divide-slate-100 px-5 sm:px-6">{orderItems(order).map((item, index) => <div key={item.id || index} className="flex items-center gap-3 py-4"><img src={imageOf(item)} alt="" className="size-14 rounded-xl bg-slate-100 object-cover" /><div className="flex-1"><p className="text-sm font-medium text-slate-900">{nameOf(item)}</p><p className="mt-1 text-xs text-slate-500">Quantity: {item.quantity}</p></div><p className="text-sm font-medium text-slate-800">{currency}{(Number(item.unit_price || item.price || 0) * Number(item.quantity || 0)).toLocaleString()}</p></div>)}</div>
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 sm:px-6"><p className="flex items-center gap-2 text-xs text-slate-500"><PackageCheck size={15} /> Cash on delivery · {order.created_at ? new Date(order.created_at).toLocaleDateString() : ""}</p><p className="text-sm font-semibold text-slate-950">Total {currency}{Number(order.total || 0).toLocaleString()}</p></div>
            </article>)}</div> : <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><PackageCheck size={22} /></div><p className="mt-4 font-medium text-slate-800">No orders yet</p><p className="mt-1 text-sm text-slate-500">After checkout, order status will show here in this browser.</p><Link href="/shop" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white">Browse products <ArrowRight size={15} /></Link></div>}
        </div>
    </div>
}
