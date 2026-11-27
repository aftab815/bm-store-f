-- Optional BM Solicitor starter catalog: two sample items for each of the ten store categories.
-- These sample products can be edited or deleted from Admin > Products.
insert into public.products (name, description, category, price, compare_at_price, stock_quantity, image_url, is_active)
values
('Classic Leather Jacket', 'A refined everyday jacket with a clean silhouette and versatile finish.', 'Men''s Clothing', 149.00, 179.00, 12, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85', true),
('Tailored Denim Jacket', 'A timeless denim layer designed for effortless everyday wear.', 'Men''s Clothing', 89.00, 109.00, 10, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85', true),
('Sculpted Evening Dress', 'An elegant statement dress with a graceful, modern fit.', 'Women''s Clothing', 129.00, 159.00, 10, 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85', true),
('Soft Tailored Set', 'A polished, comfortable set for elevated day-to-evening styling.', 'Women''s Clothing', 118.00, 145.00, 8, 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85', true),
('City Leather Loafers', 'A versatile leather shoe with a comfortable sole and refined profile.', 'Footwear', 95.00, 120.00, 14, 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85', true),
('Everyday Street Sneakers', 'Clean low-profile sneakers made for daily comfort.', 'Footwear', 78.00, 98.00, 15, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85', true),
('Structured Shoulder Bag', 'A structured handbag with a minimal shape for day or evening.', 'Handbags', 115.00, 145.00, 9, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', true),
('Classic Leather Tote', 'A spacious, understated tote for workdays and weekends.', 'Handbags', 138.00, 168.00, 7, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', true),
('Heritage Dial Watch', 'A classic timepiece with a clean dial and polished finish.', 'Watches', 155.00, 190.00, 8, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', true),
('Minimal Steel Watch', 'A contemporary watch designed to pair easily with any look.', 'Watches', 132.00, 165.00, 8, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=85', true),
('Gold Layered Necklace', 'A delicate layered necklace that adds a subtle golden accent.', 'Jewellery', 42.00, 55.00, 20, 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85', true),
('Modern Sculptural Earrings', 'Lightweight statement earrings with a polished finish.', 'Jewellery', 36.00, 48.00, 18, 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85', true),
('Tortoiseshell Sunglasses', 'Classic sunglasses with a warm tortoiseshell frame.', 'Accessories', 49.00, 65.00, 16, 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=900&q=85', true),
('Everyday Leather Belt', 'A versatile leather belt with understated hardware.', 'Accessories', 39.00, 52.00, 14, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', true),
('Amber Eau de Parfum', 'A warm, lasting fragrance with a refined amber profile.', 'Fragrance', 72.00, 90.00, 10, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85', true),
('Fresh Citrus Fragrance', 'A bright, clean fragrance for everyday wear.', 'Fragrance', 65.00, 82.00, 10, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85', true),
('Daily Skin Essentials Set', 'A simple daily skincare set for a fresh, comfortable routine.', 'Beauty & Care', 54.00, 68.00, 12, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', true),
('Nourishing Face Cream', 'A lightweight moisturiser for a soft, hydrated finish.', 'Beauty & Care', 32.00, 42.00, 16, 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85', true),
('Ceramic Accent Vase', 'A sculptural ceramic vase that brings a calm accent to your space.', 'Home & Lifestyle', 58.00, 74.00, 8, 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85', true),
('Modern Living Space Decor', 'A considered home accent selected for a warm, contemporary interior.', 'Home & Lifestyle', 84.00, 105.00, 6, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85', true);
