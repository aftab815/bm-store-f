const PRODUCTS_KEY = "bm-solicitor-products";
const ORDERS_KEY = "bm-solicitor-orders";
const SESSION_KEY = "bm-solicitor-admin-session";

export const isSupabaseConfigured = () => Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
);

export const isAdminPreviewEnabled = () =>
    process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_ADMIN_PREVIEW === "true";

const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const publicKey = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const getSession = () => {
    if (typeof window === "undefined") return null;
    try {
        return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
    } catch {
        return null;
    }
};

export const getAdminSession = () => getSession();

const api = async (path, { method = "GET", body, token, headers = {} } = {}) => {
    const response = await fetch(`${supabaseUrl()}${path}`, {
        method,
        headers: {
            apikey: publicKey(),
            Authorization: `Bearer ${token || publicKey()}`,
            "Content-Type": "application/json",
            ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = await response.text();
    if (!response.ok) {
        let message = result || "Supabase request failed";
        try { message = JSON.parse(result).message || JSON.parse(result).error_description || message; } catch { }
        throw new Error(message);
    }
    return result ? JSON.parse(result) : null;
};

export const loginAdmin = async (email, password) => {
    if (!isSupabaseConfigured()) throw new Error("Supabase is not configured. Add the project URL and publishable key to your environment settings.");
    const auth = await api("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: { email, password },
    });
    const admins = await api(`/rest/v1/admin_users?id=eq.${encodeURIComponent(auth.user.id)}&select=id`, {
        token: auth.access_token,
    });
    if (!admins?.length) throw new Error("This account does not have store admin access.");
    const session = {
        access_token: auth.access_token,
        refresh_token: auth.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (auth.expires_in || 3600),
        user: auth.user,
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
};

export const logoutAdmin = () => {
    if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
};

export const verifyAdminSession = async () => {
    const session = getSession();
    if (!session?.access_token || !isSupabaseConfigured()) return null;
    try {
        const admins = await api(`/rest/v1/admin_users?id=eq.${encodeURIComponent(session.user.id)}&select=id`, {
            token: session.access_token,
        });
        return admins?.length ? session : null;
    } catch {
        return null;
    }
};

const normalizeImage = (image) => typeof image === "string" ? image : image?.src || "/bm-solicitor-logo.png";

const normalizeProduct = (row) => ({
    ...row,
    createdAt: row.createdAt || row.created_at,
    updatedAt: row.updatedAt || row.updated_at,
    mrp: Number(row.compare_at_price ?? row.mrp ?? row.price ?? 0),
    price: Number(row.price || 0),
    stockQuantity: Number(row.stock_quantity ?? row.stockQuantity ?? 0),
    inStock: row.is_active ?? row.inStock ?? (Number(row.stock_quantity ?? row.stockQuantity ?? 0) > 0),
    images: row.image_url ? [row.image_url] : (row.images || []).map(normalizeImage),
    rating: row.rating || [],
    store: row.store || { name: "BM Solicitor", username: "bm-solicitor", logo: "/bm-solicitor-logo.png" },
});

const localProducts = () => {
    const saved = window.localStorage.getItem(PRODUCTS_KEY);
    if (saved) return JSON.parse(saved).map(normalizeProduct);
    window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify([]));
    return [];
};

export const getProducts = async () => {
    if (!isSupabaseConfigured()) return typeof window === "undefined" ? [] : localProducts().filter((product) => product.inStock);
    const rows = await api("/rest/v1/products?select=*&is_active=eq.true&order=created_at.desc");
    return rows.map(normalizeProduct);
};

export const getAdminProducts = async () => {
    if (!isSupabaseConfigured()) return localProducts();
    const session = getSession();
    if (!session) throw new Error("Your admin session has expired. Please sign in again.");
    const rows = await api("/rest/v1/products?select=*&order=created_at.desc", { token: session.access_token });
    return rows.map(normalizeProduct);
};

const uploadProductImage = async (file, token) => {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const path = `${crypto.randomUUID()}-${safeName}`;
    const response = await fetch(`${supabaseUrl()}/storage/v1/object/product-images/${path}`, {
        method: "POST",
        headers: { apikey: publicKey(), Authorization: `Bearer ${token}`, "Content-Type": file.type, "x-upsert": "false" },
        body: file,
    });
    if (!response.ok) throw new Error((await response.text()) || "Product image upload failed");
    return `${supabaseUrl()}/storage/v1/object/public/product-images/${path}`;
};

export const createProduct = async ({ name, description, price, compareAtPrice, category, stockQuantity, imageFile, imageUrl }) => {
    if (!isSupabaseConfigured()) {
        const products = localProducts();
        const product = normalizeProduct({
            id: crypto.randomUUID(), name, description, price: Number(price), mrp: Number(compareAtPrice || price),
            category, stockQuantity: Number(stockQuantity), inStock: Number(stockQuantity) > 0,
            images: [imageFile ? await fileAsDataUrl(imageFile) : imageUrl || "/bm-solicitor-logo.png"], rating: [],
            createdAt: new Date().toISOString(),
        });
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify([product, ...products]));
        return product;
    }
    const session = getSession();
    if (!session) throw new Error("Admin login required.");
    const uploadedImage = imageFile ? await uploadProductImage(imageFile, session.access_token) : imageUrl;
    if (!uploadedImage) throw new Error("Please provide at least one product image.");
    const [row] = await api("/rest/v1/products?select=*", {
        method: "POST", token: session.access_token,
        headers: { Prefer: "return=representation" },
        body: { name, description, price: Number(price), compare_at_price: Number(compareAtPrice || price), category, stock_quantity: Number(stockQuantity), is_active: Number(stockQuantity) > 0, image_url: uploadedImage },
    });
    return normalizeProduct(row);
};

export const updateProduct = async (productId, { name, description, price, compareAtPrice, category, stockQuantity, imageFile, imageUrl }) => {
    if (!isSupabaseConfigured()) {
        const updatedImage = imageFile ? await fileAsDataUrl(imageFile) : imageUrl;
        const products = localProducts().map((product) => product.id === productId ? normalizeProduct({
            ...product, name, description, price: Number(price), mrp: Number(compareAtPrice || price), category,
            stockQuantity: Number(stockQuantity), inStock: Number(stockQuantity) > 0,
            images: [updatedImage || product.images?.[0] || "/bm-solicitor-logo.png"],
            updatedAt: new Date().toISOString(),
        }) : product);
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return products.find((product) => product.id === productId);
    }
    const session = getSession();
    if (!session) throw new Error("Your admin session has expired. Please sign in again.");
    const currentProducts = await getAdminProducts();
    const currentProduct = currentProducts.find((product) => product.id === productId);
    const nextImage = imageFile ? await uploadProductImage(imageFile, session.access_token) : imageUrl || currentProduct?.images?.[0];
    if (!nextImage) throw new Error("Please provide at least one product image.");
    await api(`/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
        method: "PATCH", token: session.access_token,
        body: { name, description, price: Number(price), compare_at_price: Number(compareAtPrice || price), category, stock_quantity: Number(stockQuantity), is_active: Number(stockQuantity) > 0, image_url: nextImage },
    });
    return (await getAdminProducts()).find((product) => product.id === productId);
};

const fileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
});

export const deleteProduct = async (productId) => {
    if (!isSupabaseConfigured()) {
        const products = localProducts().filter((product) => product.id !== productId);
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return products;
    }
    const session = getSession();
    await api(`/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, { method: "DELETE", token: session?.access_token });
    return getAdminProducts();
};

export const updateProductStock = async (productId, stockQuantity) => {
    if (!isSupabaseConfigured()) {
        const products = localProducts().map((product) => product.id === productId ? { ...product, stockQuantity, inStock: stockQuantity > 0 } : product);
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        return products;
    }
    const session = getSession();
    await api(`/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
        method: "PATCH", token: session?.access_token,
        body: { stock_quantity: Number(stockQuantity), is_active: Number(stockQuantity) > 0 },
    });
    return getAdminProducts();
};

export const getAdminOrders = async () => {
    if (!isSupabaseConfigured()) {
        try { return JSON.parse(window.localStorage.getItem(ORDERS_KEY) || "[]"); } catch { return []; }
    }
    const session = getSession();
    if (!session) throw new Error("Your admin session has expired. Please sign in again.");
    return api("/rest/v1/orders?select=*,order_items(*)&order=created_at.desc", { token: session.access_token });
};

export const updateOrderStatus = async (orderId, status) => {
    const allowed = ["new", "processing", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) throw new Error("Invalid order status");
    if (!isSupabaseConfigured()) {
        const orders = await getAdminOrders();
        const updated = orders.map((order) => order.id === orderId ? { ...order, status, updated_at: new Date().toISOString() } : order);
        window.localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
        return updated;
    }
    const session = getSession();
    await api(`/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`, { method: "PATCH", token: session?.access_token, body: { status } });
    return getAdminOrders();
};

export const placeOrder = async ({ customer, address, items, paymentMethod = "COD" }) => {
    const sourceUrl = typeof window !== "undefined" ? new URL(window.location.href) : null;
    let referralSource = "direct"
    try { referralSource = document.referrer ? new URL(document.referrer).hostname || "direct" : "direct" } catch { }
    const source = sourceUrl?.searchParams.get("utm_source") || referralSource;
    const referrer = document.referrer || "direct";
    const landingPage = window.location.pathname;
    if (!isSupabaseConfigured()) {
        const products = localProducts();
        const orderItems = items.map((item) => {
            const product = products.find((entry) => entry.id === item.productId);
            if (!product || !product.inStock || product.stockQuantity < item.quantity) throw new Error(`${item.name}: the requested quantity exceeds available stock.`);
            return { product_id: product.id, product_name: product.name, image_url: product.images[0], quantity: item.quantity, unit_price: product.price };
        });
        const total = orderItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
        const order = {
            id: crypto.randomUUID(), order_number: `BM-${Date.now().toString().slice(-8)}`, customer_name: customer.name,
            customer_email: customer.email, customer_phone: customer.phone, address, items: orderItems, total,
            payment_method: paymentMethod, payment_status: "unpaid", status: "new", source, referrer, landing_page: landingPage, created_at: new Date().toISOString(),
        };
        const orders = await getAdminOrders();
        window.localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
        const stockAdjusted = products.map((product) => {
            const line = orderItems.find((item) => item.product_id === product.id);
            if (!line) return product;
            const stockQuantity = product.stockQuantity - line.quantity;
            return { ...product, stockQuantity, inStock: stockQuantity > 0 };
        });
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(stockAdjusted));
        return order;
    }
    const result = await api("/rest/v1/rpc/place_order", {
        method: "POST",
        body: {
            p_customer_name: customer.name, p_customer_email: customer.email, p_customer_phone: customer.phone,
            p_address: address, p_items: items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
            p_payment_method: paymentMethod, p_source: source, p_referrer: referrer, p_landing_page: landingPage,
        },
    });
    const orderTokens = JSON.parse(window.localStorage.getItem("bm-solicitor-customer-order-tokens") || "[]");
    window.localStorage.setItem("bm-solicitor-customer-order-tokens", JSON.stringify([result.tracking_token, ...orderTokens].slice(0, 25)));
    return result;
};

export const getCustomerOrders = async () => {
    if (!isSupabaseConfigured()) return getAdminOrders();
    const tokens = JSON.parse(window.localStorage.getItem("bm-solicitor-customer-order-tokens") || "[]");
    if (!tokens.length) return [];
    const results = await Promise.all(tokens.map((token) => api("/rest/v1/rpc/track_order", { method: "POST", body: { p_tracking_token: token } })));
    return results.filter(Boolean);
};

