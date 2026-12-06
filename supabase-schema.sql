-- Skema database BEST BATCH: akun, katalog produk + stok, keranjang per akun, pesanan, admin.
-- Jalankan di Supabase Dashboard → SQL Editor. Aman dijalankan ulang (idempotent).
-- Keamanan data dijaga Row Level Security (RLS); klien hanya memakai anon key.

-- ============================================================
-- ADMIN
-- ============================================================
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "admins_self_read" on public.admins;
create policy "admins_self_read" on public.admins
  for select using (user_id = auth.uid());
-- Tidak ada policy insert/update/delete: admin hanya bisa ditambah lewat SQL Editor, contoh:
insert into public.admins (user_id)
select id from auth.users where email = 'ardiansyahdaud@gmail.com';

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================
-- PROFIL, KERANJANG
-- ============================================================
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

alter table public.profiles enable row level security;
alter table public.carts enable row level security;

drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "carts_own" on public.carts;
create policy "carts_own" on public.carts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- PRODUK (dikelola admin; publik hanya melihat produk aktif)
-- ============================================================
create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 1 and 120),
  category text not null check (category in ('coffee-menu', 'coffee-beans', 'pastry', 'merch')),
  description jsonb not null default '{"id": "", "en": ""}'::jsonb,
  unit jsonb not null default '{"id": "", "en": ""}'::jsonb,
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  stamp jsonb not null default '{"id": "", "en": ""}'::jsonb,
  icon text not null default 'cup' check (icon in ('cup', 'pastry', 'tool', 'bag')),
  image text,
  purchase_type text not null check (purchase_type in ('ecommerce', 'whatsapp', 'in-store')),
  available_branches text[] not null default '{}'
    check (available_branches <@ array['aloha', 'golf-island', 'sunter']),
  is_active boolean not null default true,
  is_best_seller boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (is_active or public.is_admin());
drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- Data awal (disalin dari src/data/products.ts); tidak menimpa produk yang sudah ada.
insert into public.products
  (id, name, category, description, unit, price, stock, stamp, icon, image,
   purchase_type, available_branches, is_active, is_best_seller, sort_order)
values
  ('cm-01', 'Signature Batch Flat White', 'coffee-menu', '{"id":"Double ristretto House Blend dengan microfoam susu segar yang lembut dan manis alami.","en":"Double ristretto House Blend paired with velvety micro-foamed fresh milk."}'::jsonb, '{"id":"Panas / Dingin · 220ml","en":"Hot / Iced · 220ml"}'::jsonb, 42000, 30, '{"id":"Andalan Bar","en":"Bar Signature"}'::jsonb, 'cup', null, 'in-store', array['aloha','golf-island','sunter']::text[], true, true, 1),
  ('cm-02', 'Single Origin Hand Brew V60', 'coffee-menu', '{"id":"Seduhan manual presisi menggunakan biji kopi micro-lot pilihan minggu ini.","en":"Precision manual pour-over brewed with this week''s micro-lot selection."}'::jsonb, '{"id":"Panas / Dingin ala Jepang · 250ml","en":"Hot / Japanese Iced · 250ml"}'::jsonb, 48000, 30, '{"id":"Seduh Manual","en":"Slow Bar"}'::jsonb, 'cup', null, 'in-store', array['aloha','sunter']::text[], true, false, 2),
  ('cm-03', 'Cold Brew Tonic Citrus', 'coffee-menu', '{"id":"Ekstraksi cold brew 16 jam dipadukan dengan tonic water dan irisan jeruk segar.","en":"16-hour steeped cold brew layered over crisp tonic water and fresh citrus peel."}'::jsonb, '{"id":"Dingin · 280ml","en":"Iced · 280ml"}'::jsonb, 46000, 30, '{"id":"Menu Musiman","en":"Seasonal Bar"}'::jsonb, 'cup', null, 'in-store', array['aloha','golf-island','sunter']::text[], true, false, 3),
  ('cf-01', 'Ethiopia Yirgacheffe', 'coffee-beans', '{"id":"Proses washed — aroma floral, bergamot, dengan akhir rasa teh melati yang bersih.","en":"Washed process — floral, bergamot, jasmine tea finish."}'::jsonb, '{"id":"Sangrai filter · 250g","en":"Filter roast · 250g"}'::jsonb, 135000, 50, '{"id":"Lot 014 · Etiopia","en":"Lot 014 · Ethiopia"}'::jsonb, 'cup', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, true, 4),
  ('cf-02', 'Sumatra Mandheling', 'coffee-beans', '{"id":"Body tebal — cokelat hitam, kayu cedar, dan tingkat keasaman rendah.","en":"Full-bodied — dark chocolate, cedar, low acidity."}'::jsonb, '{"id":"Sangrai espresso · 250g","en":"Espresso roast · 250g"}'::jsonb, 120000, 50, '{"id":"Lot 021 · Sumatra","en":"Lot 021 · Sumatra"}'::jsonb, 'cup', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, false, 5),
  ('cf-03', 'Toraja Sapan Micro-lot', 'coffee-beans', '{"id":"Lot terbatas — gula aren, buah berbiji (stone fruit), dan aftertaste bersih.","en":"Small-lot — brown sugar, stone fruit, clean cup."}'::jsonb, '{"id":"Sangrai filter · 200g","en":"Filter roast · 200g"}'::jsonb, 158000, 50, '{"id":"Lot 009 · Mikro-lot","en":"Lot 009 · Micro-lot"}'::jsonb, 'cup', null, 'ecommerce', array['golf-island','sunter']::text[], true, true, 6),
  ('cf-04', 'House Blend Signature', 'coffee-beans', '{"id":"Racikan house blend seimbang yang dirancang khusus untuk sajian kopi berbasis susu.","en":"Balanced house blend built for milk-based drinks."}'::jsonb, '{"id":"Sangrai espresso · 1kg","en":"Espresso roast · 1kg"}'::jsonb, 280000, 50, '{"id":"Lot 044 · Racikan Rumah","en":"Lot 044 · House"}'::jsonb, 'cup', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, false, 7),
  ('ps-01', 'Basque Burnt Cheesecake', 'pastry', '{"id":"Permukaan karamel panggang dengan bagian tengah custard lembut tanpa kulit bawah.","en":"Torched top, custard centre, no crust."}'::jsonb, '{"id":"Potong · dipanggang setiap hari","en":"Slice · baked daily"}'::jsonb, 48000, 30, '{"id":"Dipanggang Hari Ini","en":"Baked Today"}'::jsonb, 'pastry', null, 'whatsapp', array['aloha','golf-island','sunter']::text[], true, true, 8),
  ('ps-02', 'Signature Butter Croissant', 'pastry', '{"id":"Adonan laminasi 27 lapis dengan 84% mentega fermentasi premium.","en":"27-layer laminated dough, 84% butter."}'::jsonb, '{"id":"Utuh · dipanggang setiap hari","en":"Whole · baked daily"}'::jsonb, 38000, 30, '{"id":"Dipanggang Hari Ini","en":"Baked Today"}'::jsonb, 'pastry', null, 'whatsapp', array['aloha','golf-island','sunter']::text[], true, true, 9),
  ('ps-03', 'Matcha Chiffon Cake', 'pastry', '{"id":"Uji matcha asli dengan remah kue seringan awan dan lapisan glasir tipis.","en":"Uji matcha, cloud-light crumb, light glaze."}'::jsonb, '{"id":"Potong · dipanggang setiap hari","en":"Slice · baked daily"}'::jsonb, 42000, 30, '{"id":"Dipanggang Hari Ini","en":"Baked Today"}'::jsonb, 'pastry', null, 'whatsapp', array['golf-island','sunter']::text[], true, false, 10),
  ('ps-04', 'Almond Pain au Chocolat', 'pastry', '{"id":"Batang cokelat hitam dengan taburan irisan almon panggang renyah.","en":"Dark chocolate batons, toasted almond flake."}'::jsonb, '{"id":"Utuh · dipanggang setiap hari","en":"Whole · baked daily"}'::jsonb, 42000, 30, '{"id":"Dipanggang Hari Ini","en":"Baked Today"}'::jsonb, 'pastry', null, 'whatsapp', array['aloha','golf-island','sunter']::text[], true, false, 11),
  ('tl-01', 'V60 Pour-Over Set', 'merch', '{"id":"Dripper keramik, server kaca, dan 40 lembar kertas filter.","en":"Dripper, server and 40 filter papers."}'::jsonb, '{"id":"Set","en":"Set"}'::jsonb, 265000, 50, '{"id":"Perlengkapan BB","en":"BB Gear"}'::jsonb, 'tool', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, false, 12),
  ('tl-02', 'Precision Coffee Scale', 'merch', '{"id":"Akurasi 0.1g lengkap dengan pengatur waktu seduh terintegrasi.","en":"0.1g accuracy with built-in brew timer."}'::jsonb, '{"id":"Buah","en":"Unit"}'::jsonb, 385000, 50, '{"id":"Perlengkapan BB","en":"BB Gear"}'::jsonb, 'tool', null, 'ecommerce', array['sunter']::text[], true, false, 13),
  ('mc-01', 'Best Batch Canvas Tote', 'merch', '{"id":"Tas kanvas katun tebal 12oz dengan sablon tipografi BEST\\BATCH.","en":"12oz heavyweight cotton canvas."}'::jsonb, '{"id":"Satu ukuran","en":"One size"}'::jsonb, 95000, 50, '{"id":"Terbatas","en":"Limited"}'::jsonb, 'bag', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, true, 14),
  ('mc-02', 'Ceramic Batch Mug 300ml', 'merch', '{"id":"Cangkir keramik glasir dengan stempel nomor batch individual.","en":"Stamped batch-number glaze finish."}'::jsonb, '{"id":"Buah","en":"Unit"}'::jsonb, 88000, 50, '{"id":"Terbatas","en":"Limited"}'::jsonb, 'bag', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, false, 15),
  ('mc-04', 'Roastery Cap', 'merch', '{"id":"Topi 6-panel terstruktur dengan bordir tanda batch.","en":"Structured 6-panel, embroidered batch mark."}'::jsonb, '{"id":"Satu ukuran","en":"One size"}'::jsonb, 120000, 50, '{"id":"Terbatas","en":"Limited"}'::jsonb, 'bag', null, 'ecommerce', array['aloha','golf-island','sunter']::text[], true, false, 16)
on conflict (id) do nothing;

-- ============================================================
-- PESANAN (dibuat hanya lewat fungsi place_order)
-- ============================================================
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
create index if not exists orders_created_idx on public.orders (created_at desc);

alter table public.orders enable row level security;
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "orders_insert_own" on public.orders; -- dari versi skema sebelumnya

-- Membuat pesanan secara atomik: cek & kurangi stok, hitung subtotal dari harga di database,
-- simpan snapshot nama + harga produk agar riwayat tetap utuh walau produk diubah/dihapus.
-- shortcut: ongkir & biaya layanan masih dihitung di klien (pembayaran demo); pindahkan ke sini saat payment gateway asli dipasang.
create or replace function public.place_order(
  p_order_number text,
  p_items jsonb,
  p_shipping_id text,
  p_payment_id text,
  p_shipping integer,
  p_surcharge integer,
  p_shipping_address jsonb
) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_item jsonb;
  v_qty integer;
  v_product public.products%rowtype;
  v_subtotal integer := 0;
  v_snapshot jsonb := '[]'::jsonb;
  v_id uuid;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;
  if p_shipping is null or p_surcharge is null or p_shipping < 0 or p_surcharge < 0 then
    raise exception 'INVALID_FEES';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty is null or v_qty <= 0 then raise exception 'INVALID_QUANTITY'; end if;

    select * into v_product from public.products
      where id = v_item ->> 'productId' and is_active and purchase_type = 'ecommerce'
      for update;
    if not found then raise exception 'PRODUCT_UNAVAILABLE:%', v_item ->> 'productId'; end if;
    if v_product.stock < v_qty then raise exception 'OUT_OF_STOCK:%', v_product.id; end if;

    update public.products set stock = stock - v_qty, updated_at = now() where id = v_product.id;
    v_subtotal := v_subtotal + v_product.price * v_qty;
    v_snapshot := v_snapshot || jsonb_build_object(
      'productId', v_product.id, 'name', v_product.name, 'price', v_product.price, 'quantity', v_qty);
  end loop;

  insert into public.orders
    (user_id, order_number, items, shipping_id, payment_id, subtotal, shipping, surcharge, total, shipping_address)
  values
    (v_uid, p_order_number, v_snapshot, p_shipping_id, p_payment_id, v_subtotal, p_shipping, p_surcharge,
     v_subtotal + p_shipping + p_surcharge, p_shipping_address)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.place_order(text, jsonb, text, text, integer, integer, jsonb) from public, anon;
grant execute on function public.place_order(text, jsonb, text, text, integer, integer, jsonb) to authenticated;

-- Admin menambah/mengurangi stok secara atomik (aman dari balapan dengan place_order).
create or replace function public.adjust_stock(p_product_id text, p_delta integer)
returns integer
language plpgsql security definer set search_path = public
as $$
declare v_stock integer;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  update public.products
    set stock = greatest(stock + p_delta, 0), updated_at = now()
    where id = p_product_id
    returning stock into v_stock;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  return v_stock;
end;
$$;
revoke all on function public.adjust_stock(text, integer) from public, anon;
grant execute on function public.adjust_stock(text, integer) to authenticated;

-- ============================================================
-- STORAGE: foto produk (baca publik, tulis hanya admin)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- ============================================================
-- HAK AKSES TABEL (project Supabase baru tidak memberi grant otomatis ke anon/authenticated;
-- tanpa ini muncul "permission denied for table ...". Baris mana yang boleh tetap diatur RLS di atas)
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.profiles, public.carts to authenticated;
grant select on public.orders, public.admins to authenticated;

-- ============================================================
-- ALAMAT PENGIRIMAN (maks. 5 per akun, tepat satu alamat utama)
-- ============================================================
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null default 'home' check (label in ('home', 'office', 'other')),
  full_name text not null check (length(full_name) between 1 and 120),
  phone text not null check (length(phone) between 6 and 30),
  address text not null check (length(address) between 5 and 500),
  city text not null check (length(city) between 2 and 80),
  postal_code text not null check (length(postal_code) between 3 and 10),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists addresses_one_primary on public.addresses (user_id) where is_primary;

alter table public.addresses enable row level security;
drop policy if exists "addresses_own" on public.addresses;
create policy "addresses_own" on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.addresses to authenticated;

-- Batas 5 alamat; alamat pertama otomatis jadi alamat utama.
create or replace function public.addresses_before_insert()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.addresses where user_id = new.user_id) >= 5 then
    raise exception 'ADDRESS_LIMIT';
  end if;
  if not exists (select 1 from public.addresses where user_id = new.user_id and is_primary) then
    new.is_primary := true;
  end if;
  return new;
end;
$$;
drop trigger if exists addresses_before_insert on public.addresses;
create trigger addresses_before_insert before insert on public.addresses
  for each row execute function public.addresses_before_insert();

-- Alamat utama dihapus → alamat tertua berikutnya menjadi alamat utama.
create or replace function public.addresses_after_delete()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if old.is_primary then
    update public.addresses set is_primary = true
    where id = (select id from public.addresses where user_id = old.user_id order by created_at limit 1);
  end if;
  return null;
end;
$$;
drop trigger if exists addresses_after_delete on public.addresses;
create trigger addresses_after_delete after delete on public.addresses
  for each row execute function public.addresses_after_delete();

-- Ganti alamat utama dalam satu transaksi (lepas dulu yang lama agar unique index tidak bentrok).
create or replace function public.set_primary_address(p_id uuid)
returns void language plpgsql security invoker set search_path = public
as $$
begin
  if not exists (select 1 from public.addresses where id = p_id and user_id = auth.uid()) then
    raise exception 'ADDRESS_NOT_FOUND';
  end if;
  update public.addresses set is_primary = false where user_id = auth.uid() and is_primary;
  update public.addresses set is_primary = true where id = p_id;
end;
$$;
revoke all on function public.set_primary_address(uuid) from public, anon;
grant execute on function public.set_primary_address(uuid) to authenticated;

-- ============================================================
-- PROFIL LENGKAP (username, bio, jenis kelamin, tanggal lahir, foto)
-- Nama tetap di auth user_metadata.full_name; kolom lama address/city/postal_code tidak dipakai lagi (diganti tabel addresses).
-- ============================================================
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists gender text;
alter table public.profiles add column if not exists birth_date date;
alter table public.profiles add column if not exists avatar_url text;

alter table public.profiles drop constraint if exists profiles_username_format;
alter table public.profiles add constraint profiles_username_format check (username ~ '^[a-z0-9_.]{3,30}$');
alter table public.profiles drop constraint if exists profiles_username_key;
alter table public.profiles add constraint profiles_username_key unique (username);
alter table public.profiles drop constraint if exists profiles_bio_length;
alter table public.profiles add constraint profiles_bio_length check (length(bio) <= 160);
alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles add constraint profiles_gender_check check (gender in ('male', 'female', 'other'));
alter table public.profiles drop constraint if exists profiles_birth_date_check;
alter table public.profiles add constraint profiles_birth_date_check check (birth_date between '1900-01-01' and current_date);
alter table public.profiles drop constraint if exists profiles_phone_check;
-- not valid: nomor lama yang formatnya berbeda tidak membuat skrip gagal; hanya data baru yang dicek.
alter table public.profiles add constraint profiles_phone_check check (phone ~ '^\+?[0-9 -]{6,20}$') not valid;

-- No. HP hanya bisa diisi sekali; perubahan berikutnya lewat CS (email).
create or replace function public.profiles_phone_lock()
returns trigger language plpgsql
as $$
begin
  if coalesce(old.phone, '') <> '' and new.phone is distinct from old.phone then
    raise exception 'PHONE_LOCKED';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_phone_lock on public.profiles;
create trigger profiles_phone_lock before update on public.profiles
  for each row execute function public.profiles_phone_lock();

-- Foto profil: baca publik, tulis hanya di folder milik sendiri (<user_id>/...).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "avatars_own_insert" on storage.objects;
create policy "avatars_own_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars_own_update" on storage.objects;
create policy "avatars_own_update" on storage.objects
  for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
-- Hapus/ganti file lewat API butuh policy SELECT (tanpa ini remove() diam-diam menghapus 0 file).
drop policy if exists "avatars_own_select" on storage.objects;
create policy "avatars_own_select" on storage.objects
  for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "product_images_admin_select" on storage.objects;
create policy "product_images_admin_select" on storage.objects
  for select to authenticated using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "avatars_own_delete" on storage.objects;
create policy "avatars_own_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================
-- PERMINTAAN HAPUS AKUN (diproses manual oleh admin)
-- Lihat permintaan:  select r.*, u.email from public.account_deletion_requests r join auth.users u on u.id = r.user_id where status = 'pending';
-- Proses:            hapus user di Authentication → Users (data ikut terhapus), atau
--                    update public.account_deletion_requests set status = 'rejected' where id = '...';
-- ============================================================
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text check (length(reason) <= 500),
  status text not null default 'pending' check (status in ('pending', 'rejected')),
  created_at timestamptz not null default now()
);
create unique index if not exists account_deletion_one_pending
  on public.account_deletion_requests (user_id) where status = 'pending';

alter table public.account_deletion_requests enable row level security;
drop policy if exists "deletion_own_insert" on public.account_deletion_requests;
create policy "deletion_own_insert" on public.account_deletion_requests
  for insert to authenticated with check (auth.uid() = user_id and status = 'pending');
drop policy if exists "deletion_select" on public.account_deletion_requests;
create policy "deletion_select" on public.account_deletion_requests
  for select using (auth.uid() = user_id or public.is_admin());
grant select, insert on public.account_deletion_requests to authenticated;

-- ============================================================
-- ULASAN CABANG (wajib login, langsung tampil, admin bisa menghapus)
-- ============================================================
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  branch_id text not null check (branch_id in ('aloha', 'golf-island', 'sunter')),
  rating integer not null check (rating between 1 and 5),
  comment text not null check (length(comment) between 10 and 1000),
  customer_name text not null check (length(customer_name) between 1 and 120),
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews for select using (true);
drop policy if exists "reviews_own_insert" on public.reviews;
create policy "reviews_own_insert" on public.reviews
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete" on public.reviews for delete using (public.is_admin());
-- Tanpa kolom user_id agar pengunjung tidak bisa memetakan ulasan ke akun.
revoke select on public.reviews from anon, authenticated;
grant select (id, branch_id, rating, comment, customer_name, created_at) on public.reviews to anon, authenticated;
grant insert, delete on public.reviews to authenticated;
