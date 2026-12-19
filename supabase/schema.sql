-- Food Market — Supabase / PostgreSQL schema
-- Run in Supabase SQL editor. Enables Row Level Security so customers only see their own data.

create extension if not exists "pgcrypto";

-- Catalogue -------------------------------------------------------------
create table category_groups (
  slug text primary key,
  name text not null,
  blurb text,
  sort int default 0
);

create table categories (
  slug text primary key,
  group_slug text not null references category_groups(slug),
  name text not null,
  image_url text,
  sort int default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_slug text not null references categories(slug),
  brand text,
  unit text not null,               -- e.g. '1 kg', '500 ml'
  mrp numeric(10,2) not null,
  price numeric(10,2) not null check (price <= mrp),
  stock int not null default 0,
  bestseller boolean default false,
  description text,
  image_urls text[] default '{}',   -- Supabase Storage public URLs
  is_active boolean default true,
  created_at timestamptz default now()
);
create index on products (category_slug);
create index products_search on products using gin (to_tsvector('simple', name || ' ' || coalesce(brand,'')));

create table banners (
  id uuid primary key default gen_random_uuid(),
  kicker text, title text not null, body text,
  cta_label text, cta_href text,
  bg_color text default '#11512e',
  image_url text,
  sort int default 0,
  is_active boolean default true
);

-- Delivery --------------------------------------------------------------
create table delivery_areas (
  pincode text primary key,
  name text not null,
  eta_minutes int not null default 30,
  is_active boolean default true
);

create table store_settings (
  id int primary key default 1 check (id = 1),
  free_delivery_above numeric(10,2) default 499,
  delivery_fee numeric(10,2) default 30
);
insert into store_settings default values;

-- Customers -------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  email text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text default 'Home',
  name text not null, phone text not null,
  line text not null, area text not null, pincode text not null
);

create table wishlist (
  user_id uuid references auth.users(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  primary key (user_id, product_id)
);

-- Orders ----------------------------------------------------------------
create type order_status as enum ('Placed','Packed','Out for delivery','Delivered','Cancelled');
create type payment_method as enum ('COD','UPI');

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null default ('FM' || to_char(now(),'YYMMDD') || lpad((floor(random()*100000))::text,5,'0')),
  user_id uuid references auth.users(id),
  address jsonb not null,           -- snapshot at time of order
  slot text not null,
  payment payment_method not null,
  payment_ref text,                 -- Razorpay payment id
  payment_status text default 'pending',
  subtotal numeric(10,2) not null,
  delivery_fee numeric(10,2) not null,
  total numeric(10,2) not null,
  status order_status not null default 'Placed',
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id),
  name text not null, unit text not null,
  price numeric(10,2) not null, qty int not null check (qty > 0)
);

-- Upload My List ---------------------------------------------------------
create table grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  name text not null, phone text not null, note text,
  image_path text not null,         -- Storage bucket 'lists' (private)
  status text not null default 'New' check (status in ('New','In progress','Order created')),
  order_id uuid references orders(id),
  created_at timestamptz default now()
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text, phone text, email text, message text not null,
  created_at timestamptz default now()
);

-- Row Level Security ----------------------------------------------------
create or replace function is_admin() returns boolean language sql stable as
$$ select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;

alter table products enable row level security;
alter table categories enable row level security;
alter table category_groups enable row level security;
alter table banners enable row level security;
alter table delivery_areas enable row level security;
alter table store_settings enable row level security;
alter table profiles enable row level security;
alter table addresses enable row level security;
alter table wishlist enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table grocery_lists enable row level security;
alter table contact_messages enable row level security;

-- Public read for catalogue
create policy "public read" on products for select using (is_active or is_admin());
create policy "public read" on categories for select using (true);
create policy "public read" on category_groups for select using (true);
create policy "public read" on banners for select using (is_active or is_admin());
create policy "public read" on delivery_areas for select using (true);
create policy "public read" on store_settings for select using (true);

-- Admin write for catalogue
create policy "admin write" on products for all using (is_admin()) with check (is_admin());
create policy "admin write" on categories for all using (is_admin()) with check (is_admin());
create policy "admin write" on banners for all using (is_admin()) with check (is_admin());
create policy "admin write" on delivery_areas for all using (is_admin()) with check (is_admin());
create policy "admin write" on store_settings for all using (is_admin()) with check (is_admin());

-- Customers own their data
create policy "own profile" on profiles for all using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());
create policy "own addresses" on addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own wishlist" on wishlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own orders read" on orders for select using (user_id = auth.uid() or is_admin());
create policy "admin orders update" on orders for update using (is_admin());
create policy "own items read" on order_items for select using (
  exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin()))
);
-- Orders are inserted by a server function (Edge Function / API route) using the service role,
-- which recalculates prices from the products table and verifies Razorpay signatures.

create policy "anyone submit list" on grocery_lists for insert with check (true);
create policy "admin lists" on grocery_lists for select using (is_admin() or user_id = auth.uid());
create policy "admin lists update" on grocery_lists for update using (is_admin());
create policy "anyone contact" on contact_messages for insert with check (true);
create policy "admin contact" on contact_messages for select using (is_admin());
