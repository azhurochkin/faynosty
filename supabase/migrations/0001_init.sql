-- Faynosty initial schema

create table public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique
);

create table public.products (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  image text not null,
  category_id bigint not null references public.categories (id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  total_cents integer not null,
  shipping_name text,
  shipping_address text,
  shipping_city text,
  shipping_zip text,
  shipping_country text,
  shipping_phone text,
  stripe_session_id text,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id bigint not null references public.products (id),
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0)
);

create index order_items_order_id_idx on public.order_items (order_id);
create index orders_user_id_idx on public.orders (user_id);

-- Catalogue: readable by everyone
alter table public.categories enable row level security;
alter table public.products enable row level security;

create policy "Categories are readable by everyone"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Products are readable by everyone"
  on public.products for select
  to anon, authenticated
  using (true);

-- Order items: a customer can add and read items of their own orders
alter table public.order_items enable row level security;

create policy "Customers can add items to their own orders"
  on public.order_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

create policy "Customers can read items of their own orders"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );
