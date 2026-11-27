'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function OrdersAreaChart({ allOrders = [] }) {
    const ordersPerDay = allOrders.reduce((acc, order) => {
        const timestamp = order.created_at || order.createdAt
        if (!timestamp) return acc
        const date = new Date(timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" })
        acc[date] = (acc[date] || 0) + 1
        return acc
    }, {})
    const chartData = Object.entries(ordersPerDay).map(([date, orders]) => ({ date, orders })).slice(-14)

    if (!chartData.length) return <div className="flex h-[260px] items-center justify-center rounded-xl bg-slate-50/80 text-sm text-slate-400">Order activity chart yahan show hogi.</div>

    return <div className="h-[260px] w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs><linearGradient id="ordersFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#16a34a" stopOpacity={0.24} /><stop offset="95%" stopColor="#16a34a" stopOpacity={0.015} /></linearGradient></defs>
                <CartesianGrid stroke="#e9eeea" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dy={8} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 12 }} />
                <Area type="monotone" dataKey="orders" name="Orders" stroke="#15803d" fill="url(#ordersFill)" strokeWidth={2.5} activeDot={{ r: 5, fill: "#15803d", stroke: "white", strokeWidth: 2 }} />
            </AreaChart>
        </ResponsiveContainer>
    </div>
}
