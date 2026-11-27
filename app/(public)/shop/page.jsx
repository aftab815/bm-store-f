'use client'
import { Suspense } from "react"
import ProductCard from "@/components/ProductCard"
import { MoveLeftIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"

 function ShopContent() {

    // get query params ?search=abc
    const searchParams = useSearchParams()
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const router = useRouter()

    const products = useSelector(state => state.product.list)

    const filteredProducts = products.filter(product => {
        const matchesSearch = !search || `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase())
        const matchesCategory = !category || product.category?.toLowerCase() === category.toLowerCase()
        return matchesSearch && matchesCategory
    })

    return (
        <div className="min-h-[70vh] mx-6">
            <div className=" max-w-7xl mx-auto">
                <h1 onClick={() => router.push('/shop')} className="text-2xl text-slate-500 my-6 flex items-center gap-2 cursor-pointer"> {(search || category) && <MoveLeftIcon size={20} />} {category ? <><span className="text-slate-700 font-medium">{category}</span><span>Collection</span></> : <>All <span className="text-slate-700 font-medium">Products</span></>}</h1>
                {filteredProducts.length ? <div className="mb-32 mx-auto grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 xl:gap-8">
                    {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
                </div> : <div className="mb-24 rounded-2xl border border-dashed border-slate-300 py-16 text-center"><p className="text-lg font-medium text-slate-800">{search || category ? "No products found" : "The collection is coming soon"}</p><p className="mt-2 text-sm text-slate-500">{search || category ? "Try another search or browse a different category." : "New arrivals will be listed here."}</p></div>}
            </div>
        </div>
    )
}


export default function Shop() {
  return (
    <Suspense fallback={<div>Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
