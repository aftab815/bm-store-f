'use client'

import { clearCart } from '@/lib/features/cart/cartSlice'
import { LockKeyhole, MapPin, Truck } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getProducts, placeOrder } from '@/lib/admin-data'
import { setProduct } from '@/lib/features/product/productSlice'

const emptyCustomer = { name: '', email: '', phone: '', street: '', city: '', state: '', zip: '', country: '' }

export default function OrderSummary({ totalPrice, items }) {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '$'
    const dispatch = useDispatch()
    const router = useRouter()
    const [customer, setCustomer] = useState(emptyCustomer)
    const [placing, setPlacing] = useState(false)

    const place = async (event) => {
        event.preventDefault()
        if (!items.length) return toast.error('Your cart is empty.')
        setPlacing(true)
        try {
            const order = await placeOrder({
                customer: { name: customer.name, email: customer.email, phone: customer.phone },
                address: { street: customer.street, city: customer.city, state: customer.state, zip: customer.zip, country: customer.country },
                items: items.map((item) => ({ productId: item.id, quantity: item.quantity, name: item.name })),
                paymentMethod: 'COD',
            })
            dispatch(setProduct(await getProducts()))
            dispatch(clearCart())
            toast.success(`Order ${order.order_number || ''} placed successfully.`)
            router.push('/orders')
        } catch (error) { toast.error(error.message || 'Your order could not be placed. Please try again.') }
        finally { setPlacing(false) }
    }

    return <form onSubmit={place} className='w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm lg:max-w-[360px] lg:p-6'>
        <h2 className='text-xl font-semibold text-slate-900'>Delivery & payment</h2>
        <p className='mt-1 text-xs text-slate-500'>Customer details dein; order aapke admin dashboard mein aa jayega.</p>
        <div className='mt-5 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2.5 text-xs font-medium text-green-800'><Truck size={16} /> Cash on delivery</div>
        <div className='my-5 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-5 text-slate-500'><LockKeyhole size={15} className='mt-0.5 shrink-0' />Customer contact aur delivery address order ke saath store honge, taake aap shipment arrange kar saken.</div>
        <div className='space-y-3'>
            <label className='block text-xs font-medium text-slate-600'>Full name<input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} minLength={2} required placeholder='Customer name' className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
            <div className='grid grid-cols-2 gap-3'>
                <label className='block text-xs font-medium text-slate-600'>Email<input type='email' value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} required placeholder='name@email.com' className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
                <label className='block text-xs font-medium text-slate-600'>Phone<input type='tel' value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} minLength={5} required placeholder='+92 …' className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
            </div>
            <label className='block text-xs font-medium text-slate-600'>Street address<input value={customer.street} onChange={(e) => setCustomer({ ...customer, street: e.target.value })} required placeholder='House, street, area' className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
            <div className='grid grid-cols-2 gap-3'>
                <label className='block text-xs font-medium text-slate-600'>City<input value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} required className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
                <label className='block text-xs font-medium text-slate-600'>State / province<input value={customer.state} onChange={(e) => setCustomer({ ...customer, state: e.target.value })} required className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
                <label className='block text-xs font-medium text-slate-600'>Postal code<input value={customer.zip} onChange={(e) => setCustomer({ ...customer, zip: e.target.value })} required className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
                <label className='block text-xs font-medium text-slate-600'>Country<input value={customer.country} onChange={(e) => setCustomer({ ...customer, country: e.target.value })} required className='mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400' /></label>
            </div>
        </div>
        <div className='my-5 flex items-center justify-between border-y border-slate-100 py-4'><div><p className='text-xs text-slate-500'>Items: {items.reduce((sum, item) => sum + item.quantity, 0)}</p><p className='mt-1 flex items-center gap-1 text-xs text-slate-500'><MapPin size={13} /> Shipping included</p></div><div className='text-right'><p className='text-xs text-slate-500'>Total due on delivery</p><p className='mt-1 text-xl font-semibold text-slate-950'>{currency}{Number(totalPrice).toLocaleString()}</p></div></div>
        <button disabled={placing || !items.length} className='w-full rounded-xl bg-slate-950 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50'>{placing ? 'Order place ho raha hai…' : 'Place cash-on-delivery order'}</button>
        <p className='mt-3 text-center text-[11px] leading-5 text-slate-400'>Abhi online card payment enabled nahi hai. COD order seedha admin dashboard mein record hoga.</p>
    </form>
}
