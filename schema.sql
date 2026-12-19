-- =====================================================================
--  BULUT — схема базы для Supabase
--  Как применить: Supabase → SQL Editor → New query → вставить весь файл → Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Администраторы ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Категории ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ru text not null,
  name_ky text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Товары ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  name_ru text not null,
  name_ky text,
  tagline_ru text,
  tagline_ky text,
  description_ru text,
  description_ky text,
  benefits_ru text[] not null default '{}',
  benefits_ky text[] not null default '{}',
  filling_ru text,
  filling_ky text,
  cover_ru text,
  cover_ky text,
  care_ru text,
  care_ky text,
  firmness smallint check (firmness between 1 and 5),
  color text not null default '#E3EEFF',
  images text[] not null default '{}',
  -- [{ "label": "50×70", "price": 2400, "old_price": 2900 }]
  sizes jsonb not null default '[]'::jsonb,
  -- [{ "label_ru": "Высота", "label_ky": "Бийиктиги", "value": "12 см" }]
  specs jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  sort int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_sort_idx on public.products(is_active, sort);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- ---------- Заказы ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001),
  customer_name text not null,
  phone text not null,
  address text,
  delivery text,
  comment text,
  -- [{ product_id, name, size, price, qty, image }]
  items jsonb not null,
  total numeric(12,2) not null,
  status text not null default 'new' check (status in ('new','confirmed','shipped','done','cancelled')),
  lang text,
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

-- ---------- Настройки магазина (одна строка) ----------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- =====================================================================
--  Оформление заказа. Покупатель НЕ пишет в таблицу orders напрямую:
--  функция сама берёт цены из базы, поэтому подменить цену нельзя.
-- =====================================================================
create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_delivery text,
  p_comment text,
  p_items jsonb,
  p_lang text default 'ru'
) returns json
language plpgsql security definer set search_path = public
as $$
declare
  it jsonb;
  prod public.products%rowtype;
  sz jsonb;
  v_price numeric;
  v_qty int;
  v_items jsonb := '[]'::jsonb;
  v_total numeric := 0;
  v_order public.orders%rowtype;
begin
  if coalesce(trim(p_customer_name), '') = '' or length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 9 then
    raise exception 'Укажите имя и телефон';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'Корзина пуста';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    select * into prod from public.products
      where id = (it->>'product_id')::uuid and is_active;
    if not found then
      raise exception 'Товар не найден или снят с продажи';
    end if;

    sz := null;
    select value into sz from jsonb_array_elements(prod.sizes)
      where value->>'label' = it->>'size' limit 1;
    if sz is null then
      raise exception 'Размер «%» не найден у товара «%»', it->>'size', prod.name_ru;
    end if;

    v_price := (sz->>'price')::numeric;
    v_qty := greatest(1, least(99, coalesce((it->>'qty')::int, 1)));
    v_total := v_total + v_price * v_qty;
    v_items := v_items || jsonb_build_object(
      'product_id', prod.id, 'name', prod.name_ru, 'size', sz->>'label',
      'price', v_price, 'qty', v_qty, 'image', prod.images[1]
    );
  end loop;

  insert into public.orders (customer_name, phone, address, delivery, comment, items, total, lang)
  values (left(trim(p_customer_name), 120), left(trim(p_phone), 40), left(p_address, 300),
          left(p_delivery, 20), left(p_comment, 1000), v_items, v_total, left(p_lang, 5))
  returning * into v_order;

  return json_build_object('id', v_order.id, 'number', v_order.number, 'total', v_order.total);
end $$;
grant execute on function public.place_order(text, text, text, text, text, jsonb, text) to anon, authenticated;

-- =====================================================================
--  Права доступа (Row Level Security)
-- =====================================================================
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.settings enable row level security;

-- admins: только сами админы видят список
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select using (public.is_admin());

-- категории: читают все, меняют админы
drop policy if exists "categories read" on public.categories;
create policy "categories read" on public.categories for select using (true);
drop policy if exists "categories write" on public.categories;
create policy "categories write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- товары: покупатели видят только активные, админы — все
drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select using (is_active or public.is_admin());
drop policy if exists "products write" on public.products;
create policy "products write" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- заказы: только админы (создаются через place_order)
drop policy if exists "orders admin" on public.orders;
create policy "orders admin" on public.orders for all using (public.is_admin()) with check (public.is_admin());

-- настройки: читают все, меняют админы
drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select using (true);
drop policy if exists "settings write" on public.settings;
create policy "settings write" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
--  Хранилище фото товаров (публичное чтение, загрузка — только админы)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do update set public = true;

drop policy if exists "product photos read" on storage.objects;
create policy "product photos read" on storage.objects for select
  using (bucket_id = 'products');
drop policy if exists "product photos insert" on storage.objects;
create policy "product photos insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and public.is_admin());
drop policy if exists "product photos update" on storage.objects;
create policy "product photos update" on storage.objects for update to authenticated
  using (bucket_id = 'products' and public.is_admin());
drop policy if exists "product photos delete" on storage.objects;
create policy "product photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'products' and public.is_admin());
