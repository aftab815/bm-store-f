-- BM Solicitor single-store commerce schema for Supabase.
-- Run this once in Supabase SQL Editor. Add your admin user at the bottom.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
    id uuid primary key references auth.users(id) on delete cascade,
    created_at timestamptz not null default now()
);

create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text not null default '',
    category text not null default 'Other',
    price numeric(12,2) not null check (price >= 0),
    compare_at_price numeric(12,2) not null default 0 check (compare_at_price >= 0),
    stock_quantity integer not null default 0 check (stock_quantity >= 0),
    image_url text not null,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    order_number text not null unique default ('BM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
    tracking_token uuid not null unique default gen_random_uuid(),
    customer_name text not null,
    customer_email text not null,
    customer_phone text not null,
    address jsonb not null,
    subtotal numeric(12,2) not null default 0,
    total numeric(12,2) not null default 0,
    payment_method text not null default 'COD' check (payment_method in ('COD')),
    payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
    status text not null default 'new' check (status in ('new', 'processing', 'shipped', 'delivered', 'cancelled')),
    source text not null default 'direct',
    referrer text not null default 'direct',
    landing_page text not null default '/',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    product_id uuid references public.products(id) on delete set null,
    product_snapshot jsonb not null,
    quantity integer not null check (quantity > 0),
    unit_price numeric(12,2) not null check (unit_price >= 0),
    created_at timestamptz not null default now()
);

create index if not exists products_active_created_idx on public.products (is_active, created_at desc);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
    for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
    for each row execute function public.set_updated_at();

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1 from public.admin_users where id = (select auth.uid())
    );
$$;

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admin_users to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;

drop policy if exists "Admins can read their own admin row" on public.admin_users;
create policy "Admins can read their own admin row" on public.admin_users
    for select to authenticated using (id = (select auth.uid()));

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products" on public.products
    for select to anon, authenticated using (is_active or (select public.is_store_admin()));
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
    for all to authenticated using ((select public.is_store_admin())) with check ((select public.is_store_admin()));

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders" on public.orders
    for select to authenticated using ((select public.is_store_admin()));
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders
    for update to authenticated using ((select public.is_store_admin())) with check ((select public.is_store_admin()));

drop policy if exists "Admins read order items" on public.order_items;
create policy "Admins read order items" on public.order_items
    for select to authenticated using ((select public.is_store_admin()));

create or replace function public.place_order(
    p_customer_name text,
    p_customer_email text,
    p_customer_phone text,
    p_address jsonb,
    p_items jsonb,
    p_payment_method text default 'COD',
    p_source text default 'direct',
    p_referrer text default 'direct',
    p_landing_page text default '/'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_order public.orders%rowtype;
    v_item jsonb;
    v_product public.products%rowtype;
    v_quantity integer;
    v_total numeric(12,2) := 0;
begin
    if length(trim(coalesce(p_customer_name, ''))) < 2
       or length(trim(coalesce(p_customer_phone, ''))) < 5
       or length(trim(coalesce(p_customer_email, ''))) < 5 then
        raise exception 'Please provide valid customer contact details';
    end if;
    if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
        raise exception 'Order must include at least one product';
    end if;
    if p_payment_method <> 'COD' then
        raise exception 'Only cash on delivery is available right now';
    end if;

    insert into public.orders (customer_name, customer_email, customer_phone, address, payment_method, source, referrer, landing_page)
    values (trim(p_customer_name), trim(p_customer_email), trim(p_customer_phone), coalesce(p_address, '{}'::jsonb), 'COD',
        left(coalesce(nullif(trim(p_source), ''), 'direct'), 120),
        left(coalesce(nullif(trim(p_referrer), ''), 'direct'), 500),
        left(coalesce(nullif(trim(p_landing_page), ''), '/'), 500))
    returning * into v_order;

    for v_item in select value from jsonb_array_elements(p_items)
    loop
        v_quantity := greatest(0, least(coalesce((v_item->>'quantity')::integer, 0), 50));
        if v_quantity < 1 then raise exception 'Invalid product quantity'; end if;

        select * into v_product from public.products
        where id = (v_item->>'product_id')::uuid and is_active = true
        for update;
        if not found then raise exception 'A selected product is unavailable'; end if;
        if v_product.stock_quantity < v_quantity then raise exception 'Not enough stock for %', v_product.name; end if;

        update public.products set stock_quantity = stock_quantity - v_quantity,
            is_active = (stock_quantity - v_quantity) > 0, updated_at = now()
        where id = v_product.id;

        insert into public.order_items (order_id, product_id, product_snapshot, quantity, unit_price)
        values (v_order.id, v_product.id,
            jsonb_build_object('name', v_product.name, 'image_url', v_product.image_url, 'category', v_product.category),
            v_quantity, v_product.price);
        v_total := v_total + v_product.price * v_quantity;
    end loop;

    update public.orders set subtotal = v_total, total = v_total, updated_at = now()
    where id = v_order.id returning * into v_order;

    return jsonb_build_object('id', v_order.id, 'order_number', v_order.order_number, 'tracking_token', v_order.tracking_token,
        'total', v_order.total, 'status', v_order.status, 'created_at', v_order.created_at);
end;
$$;

revoke all on function public.place_order(text, text, text, jsonb, jsonb, text, text, text, text) from public;
grant execute on function public.place_order(text, text, text, jsonb, jsonb, text, text, text, text) to anon, authenticated;

create or replace function public.track_order(p_tracking_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
    select jsonb_build_object(
        'id', o.id,
        'order_number', o.order_number,
        'status', o.status,
        'total', o.total,
        'payment_method', o.payment_method,
        'created_at', o.created_at,
        'order_items', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', i.id,
                'product_snapshot', i.product_snapshot,
                'quantity', i.quantity,
                'unit_price', i.unit_price
            )) from public.order_items i where i.order_id = o.id
        ), '[]'::jsonb)
    )
    from public.orders o
    where o.tracking_token = p_tracking_token;
$$;
revoke all on function public.track_order(uuid) from public;
grant execute on function public.track_order(uuid) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects
    for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects
    for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_store_admin()));
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects
    for update to authenticated using (bucket_id = 'product-images' and (select public.is_store_admin()))
    with check (bucket_id = 'product-images' and (select public.is_store_admin()));
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
    for delete to authenticated using (bucket_id = 'product-images' and (select public.is_store_admin()));

-- After creating your account under Supabase Authentication > Users, run this
-- with the account email you will use to manage the store:
-- insert into public.admin_users (id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
-- on conflict (id) do nothing;
