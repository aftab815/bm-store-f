# BM Solicitor Supabase setup

The storefront and admin use the Supabase REST API with the publishable/anon key. The Supabase service-role key is never used by the browser.

## 1. Create the database tables

1. Open the Supabase project and go to **SQL Editor**.
2. Paste and run [`schema.sql`](./schema.sql).
3. In **Authentication > Users**, create the owner account with the email and password you will use at `/admin/login`.
4. In SQL Editor, run this, replacing the email with that account's email:

```sql
insert into public.admin_users (id)
select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
on conflict (id) do nothing;
```

The SQL creates products, private orders, order items, tracking functions, RLS policies, and the public product-image bucket. Customer checkout uses the `place_order` function; customers cannot query the private orders table. A random tracking token lets the customer see their order status in the same browser.

## 2. Connect this Next.js project

Copy `.env.example` to `.env.local`, then set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_CURRENCY_SYMBOL=PKR
```

Get the URL and publishable/anon key from **Project Settings > API**. Keep the service-role key private and do not add it to this project.

## 3. Use the dashboard

- Visit `/admin/login` and sign in with the owner account.
- Add products under **Products**. They appear on the customer storefront.
- Customer cash-on-delivery checkouts create records under **Orders** with customer contact, delivery address, purchased items, status, and traffic source.
- Update an order's delivery status from the order list. The customer can see tracking status in the same browser where they placed the order.

Without Supabase credentials, local development uses browser storage as a preview. Preview data stays on that browser and is not a production database.
