-- Skema database BEST BATCH (akun, keranjang per akun, riwayat pesanan).
-- Jalankan sekali di Supabase Dashboard → SQL Editor.
-- Keamanan data dijaga oleh Row Level Security: tiap pengguna hanya bisa membaca/menulis datanya sendiri.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  address text,
  city text,
  postal_code text,
  updated_at timestamptz not null default now()
);

create table if not exists public.carts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  order_number text not null,
  items jsonb not null,
  shipping_id text not null,
  payment_id text not null,
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null check (shipping >= 0),
  surcharge integer not null check (surcharge >= 0),
  total integer not null check (total >= 0),
  shipping_address jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.carts enable row level security;
alter table public.orders enable row level security;

drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "carts_own" on public.carts;
create policy "carts_own" on public.carts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Pesanan hanya bisa dibuat & dibaca pemiliknya; tidak bisa diubah/dihapus dari klien.
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id);
