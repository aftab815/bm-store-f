'use client'

import Image from "next/image"
import { ImagePlus, LoaderCircle, Package, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { useDispatch } from "react-redux"
import { categories } from "@/assets/assets"
import { createProduct, deleteProduct, getAdminProducts, isSupabaseConfigured, updateProduct, updateProductStock } from "@/lib/admin-data"
import { setProduct } from "@/lib/features/product/productSlice"
import { isNextImageOptimizable } from "@/lib/image-optimization"

const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
const emptyForm = { name: "", description: "", category: categories[0], price: "", compareAtPrice: "", stockQuantity: "1", imageUrl: "" }

export default function AdminProductsPage() {
    const dispatch = useDispatch()
    const fileInput = useRef(null)
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [editingProductId, setEditingProductId] = useState(null)
    const [search, setSearch] = useState("")
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState("")
    const [form, setForm] = useState(emptyForm)

    const openCreateForm = () => {
        setEditingProductId(null)
        setForm(emptyForm)
        setImageFile(null)
        setImagePreview("")
        setShowForm(true)
    }

    const openEditForm = (product) => {
        setEditingProductId(product.id)
        setForm({ name: product.name || "", description: product.description || "", category: product.category || categories[0], price: String(product.price ?? ""), compareAtPrice: String(product.mrp ?? product.price ?? ""), stockQuantity: String(product.stockQuantity ?? 0), imageUrl: product.images?.[0] || "" })
        setImageFile(null)
        setImagePreview(product.images?.[0] || "")
        setShowForm(true)
    }

    const refresh = useCallback(async () => {
        try { const rows = await getAdminProducts(); setProducts(rows) }
        catch (error) { toast.error(error.message || "Products could not be loaded. Please try again.") }
        finally { setLoading(false) }
    }, [])
    useEffect(() => { refresh() }, [refresh])

    const selectImage = (file) => {
        if (!file) return
        if (!file.type.startsWith("image/")) return toast.error("Please select a valid image file.")
        if (file.size > 2 * 1024 * 1024) return toast.error("Please choose an image smaller than 2 MB.")
        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
    }

    const submitProduct = async (event) => {
        event.preventDefault()
        if (!form.name.trim() || !form.description.trim()) return toast.error("Enter a product name and description.")
        if (!imageFile && !form.imageUrl.trim()) return toast.error("Upload a product image or enter an image URL.")
        setSaving(true)
        try {
            const values = { ...form, price: Number(form.price), compareAtPrice: Number(form.compareAtPrice || form.price), stockQuantity: Number(form.stockQuantity), imageFile, imageUrl: form.imageUrl }
            const savedProduct = editingProductId ? await updateProduct(editingProductId, values) : await createProduct(values)
            const nextProducts = editingProductId ? products.map((product) => product.id === editingProductId ? savedProduct : product) : [savedProduct, ...products]
            setProducts(nextProducts)
            dispatch(setProduct(await publicProductsWith(nextProducts)))
            setForm(emptyForm)
            setEditingProductId(null)
            setImageFile(null); setImagePreview(""); setShowForm(false)
            toast.success(editingProductId ? "Product changes saved and published." : "Product added and published to your storefront.")
        } catch (error) { toast.error(error.message || "Product could not be saved. Please try again.") }
        finally { setSaving(false) }
    }

    const removeProduct = async (product) => {
        if (!window.confirm(`Delete “${product.name}” from your catalog?`)) return
        try {
            const nextProducts = await deleteProduct(product.id)
            setProducts(nextProducts)
            dispatch(setProduct(nextProducts.filter((item) => item.inStock)))
            toast.success("Product deleted successfully.")
        } catch (error) { toast.error(error.message || "Product could not be deleted. Please try again.") }
    }

    const changeStock = async (product, value) => {
        const quantity = Math.max(0, Number(value) || 0)
        try {
            const nextProducts = await updateProductStock(product.id, quantity)
            setProducts(nextProducts)
            dispatch(setProduct(nextProducts.filter((item) => item.inStock)))
            toast.success("Inventory updated successfully.")
        } catch (error) { toast.error(error.message || "Inventory could not be updated. Please try again.") }
    }

    const visibleProducts = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase()))

    return <div className="mx-auto max-w-6xl space-y-6 pb-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.17em] text-green-700">Inventory</p><h1 className="text-3xl font-semibold tracking-tight text-slate-950">Products</h1><p className="mt-2 text-sm text-slate-500">Apne storefront ke items yahan add, stock update ya remove karein.</p></div>
            <button onClick={openCreateForm} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"><Plus size={17} /> Add product</button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">All products</p><p className="mt-3 text-3xl font-semibold text-slate-950">{products.length}</p></article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Available</p><p className="mt-3 text-3xl font-semibold text-slate-950">{products.filter((item) => item.inStock).length}</p></article>
            <article className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Out of stock</p><p className="mt-3 text-3xl font-semibold text-slate-950">{products.filter((item) => !item.inStock).length}</p></article>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <div><h2 className="font-semibold text-slate-900">Your catalog</h2><p className="mt-1 text-xs text-slate-500">Changes show on the customer storefront.</p></div>
                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-500"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="w-full outline-none sm:w-44" /></label>
            </div>
            {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading products…</div> : visibleProducts.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-3 font-medium">Product</th><th className="px-6 py-3 font-medium">Category</th><th className="px-6 py-3 font-medium">Price</th><th className="px-6 py-3 font-medium">Stock</th><th className="px-6 py-3 text-right font-medium">Action</th></tr></thead>
                <tbody className="divide-y divide-slate-100">{visibleProducts.map((product) => <tr key={product.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-slate-100 p-1">{product.images?.[0] && <Image unoptimized={!isNextImageOptimizable(product.images[0])} src={product.images[0]} alt={product.name} fill className="object-contain p-1" />}</div><div><p className="font-medium text-slate-900">{product.name}</p><p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">{product.description}</p></div></div></td>
                    <td className="px-6 py-4 text-slate-600">{product.category}</td><td className="px-6 py-4 font-medium text-slate-900">{currency}{Number(product.price).toLocaleString()}</td>
                    <td className="px-6 py-4"><label className="flex items-center gap-2 text-xs text-slate-500"><input type="number" min="0" value={product.stockQuantity} onChange={(e) => setProducts((current) => current.map((row) => row.id === product.id ? { ...row, stockQuantity: e.target.value } : row))} onBlur={(e) => changeStock(product, e.target.value)} className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-800 outline-none focus:border-slate-400" /><span className={`rounded-full px-2 py-1 ${product.inStock ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{product.inStock ? "Available" : "Out"}</span></label></td>
                    <td className="px-6 py-4 text-right"><div className="flex justify-end gap-1"><button onClick={() => openEditForm(product)} aria-label={`Edit ${product.name}`} title="Edit product" className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"><Pencil size={16} /></button><button onClick={() => removeProduct(product)} aria-label={`Delete ${product.name}`} title="Delete product" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button></div></td>
                </tr>)}</tbody>
            </table></div> : <div className="px-6 py-14 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Package size={22} /></div><p className="mt-4 font-medium text-slate-800">{search ? "No matching products" : "Your catalog is ready"}</p><p className="mt-1 text-sm text-slate-500">{search ? "Search kisi aur naam ya category se karein." : "Pehla product add karein; woh website ke Shop page par nazar aayega."}</p>{!search && <button onClick={() => setShowForm(true)} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white">Add your first product</button>}</div>}
        </section>

        {showForm && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px] sm:items-center">
            <form onSubmit={submitProduct} className="my-6 w-full max-w-2xl rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
                <div className="flex items-start justify-between"><div><h2 className="text-xl font-semibold text-slate-950">{editingProductId ? "Edit product" : "Add a product"}</h2><p className="mt-1 text-sm text-slate-500">Product details appear on your customer storefront.</p></div><button type="button" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-700">Product name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={120} placeholder="e.g. Tailored blazer" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></label>
                    <label className="text-sm font-medium text-slate-700">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 font-normal outline-none focus:border-slate-400">{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                    <label className="text-sm font-medium text-slate-700">Price ({currency})<input type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required placeholder="0.00" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></label>
                    <label className="text-sm font-medium text-slate-700">Compare-at price ({currency})<input type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} placeholder="Optional" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></label>
                    <label className="text-sm font-medium text-slate-700">Quantity in stock<input type="number" min="0" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></label>
                    <div className="text-sm font-medium text-slate-700">Product photo<div className="mt-2 flex items-center gap-3"><button type="button" onClick={() => fileInput.current?.click()} className="flex h-12 items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 text-sm font-normal text-slate-600 hover:bg-slate-50"><ImagePlus size={17} /> Upload image</button><input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => selectImage(e.target.files?.[0])} />{imagePreview && <div className="relative size-12 overflow-hidden rounded-xl"><Image src={imagePreview} alt="Preview" fill unoptimized className="object-cover" /></div>}</div><input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Or paste an image URL" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></div>
                    <label className="text-sm font-medium text-slate-700 sm:col-span-2">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} maxLength={2000} required placeholder="Product details, fabric, fit, care…" className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-slate-400" /></label>
                </div>
                {!isSupabaseConfigured() && <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">Local preview mode: product isi browser mein save hoga aur isi browser ke storefront par dikhai dega.</p>}
                <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-xl px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100">Cancel</button><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60">{saving && <LoaderCircle size={16} className="animate-spin" />} {editingProductId ? "Save changes" : "Save product"}</button></div>
            </form>
        </div>}
    </div>
}

async function publicProductsWith(currentProducts) {
    const { getProducts } = await import("@/lib/admin-data")
    if (isSupabaseConfigured()) return getProducts()
    return currentProducts.filter((item) => item.inStock)
}
