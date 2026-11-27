'use client'

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, LockKeyhole, LoaderCircle } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { loginAdmin, isAdminPreviewEnabled, isSupabaseConfigured } from "@/lib/admin-data"
import { useRouter } from "next/navigation"

export default function AdminLoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)

    const submit = async (event) => {
        event.preventDefault()
        setLoading(true)
        try {
            await loginAdmin(email, password)
            toast.success("Signed in successfully.")
            router.replace("/admin")
        } catch (error) { toast.error(error.message || "Sign-in failed. Please check your details and try again.") }
        finally { setLoading(false) }
    }

    if (!isSupabaseConfigured() && isAdminPreviewEnabled()) return <div className="flex min-h-screen items-center justify-center bg-[#f7f8f7] p-5">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Image src="/bm-solicitor-logo.png" alt="BM Solicitor" width={90} height={90} className="mx-auto h-20 w-20 object-contain" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Development preview</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">Admin access</h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">Local preview enabled hai. Supabase connect karne ke baad is page par admin email aur password se login hoga.</p>
            <Link href="/admin" className="mt-6 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800">Open dashboard</Link>
            <Link href="/" className="mt-5 flex items-center justify-center gap-1 text-sm text-slate-500"><ArrowLeft size={15} /> Storefront</Link>
        </div>
    </div>

    return <div className="flex min-h-screen items-center justify-center bg-[#f7f8f7] p-5">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <Image src="/bm-solicitor-logo.png" alt="BM Solicitor" width={80} height={80} className="h-16 w-16 object-contain" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-green-700">Store owner</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-950">Admin sign in</h1>
            <p className="mt-2 text-sm text-slate-500">Apne Supabase admin account se sign in karein.</p>
            {!isSupabaseConfigured() && <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Supabase is not configured. Add your project URL and publishable key to the environment settings.</p>}
            <label className="mt-6 block text-sm font-medium text-slate-700">Email
                <span className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-slate-400"><LockKeyhole size={16} className="text-slate-400" /><input className="w-full py-3 outline-none" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></span>
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Password
                <input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-slate-400" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <button disabled={loading || !isSupabaseConfigured()} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50">{loading && <LoaderCircle size={17} className="animate-spin" />} Sign in</button>
            <Link href="/" className="mt-5 flex items-center justify-center gap-1 text-sm text-slate-500"><ArrowLeft size={15} /> Back to store</Link>
        </form>
    </div>
}
