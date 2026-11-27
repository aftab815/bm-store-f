export default function PublicLoading() {
    return <main aria-live="polite" aria-busy="true" className="mx-auto min-h-[65vh] max-w-7xl px-6 py-10">
        <p className="sr-only">Loading page</p>
        <div className="h-9 w-52 animate-pulse rounded-lg bg-slate-100" />
        <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="animate-pulse"><div className="aspect-square rounded-2xl bg-slate-100" /><div className="mt-3 h-4 w-3/4 rounded bg-slate-100" /><div className="mt-2 h-3 w-1/3 rounded bg-slate-100" /></div>)}
        </div>
    </main>
}
