export const isNextImageOptimizable = (source) => {
    if (typeof source !== "string") return true;
    if (source.startsWith("/") && !source.startsWith("//")) return true;
    if (source.startsWith("data:") || source.startsWith("blob:")) return false;
    try {
        const hostname = new URL(source).hostname;
        return hostname === "images.unsplash.com" || hostname.endsWith(".supabase.co");
    } catch {
        return false;
    }
};
