-- ============================================================
-- Art Emporium: database schema
-- Apply with: npm run db:apply   (safe to run again)
--
-- Every table has RLS on and NO policies: the browser never talks to the
-- database. All reads and writes go through our Next.js server with the
-- secret (service-role) key, which bypasses RLS.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- helpers ----------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- categories ----------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text not null,
  image       text not null default '',
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- products ----------
-- colors: [{ "id": "tan", "name": "Tan", "hex": "#b5713f", "images": ["https://..."], "stock": 4 }]
-- When a product has colours, stock is kept per colour and products.stock is ignored.
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name         text not null,
  category_id  uuid references public.categories(id) on delete set null,
  images       text[] not null default '{}',
  price        int  not null check (price >= 0),
  mrp          int  not null check (mrp >= 0),
  stock        int  not null default 0 check (stock >= 0),
  low_stock_at int  not null default 3 check (low_stock_at >= 0),
  colors       jsonb not null default '[]'::jsonb,
  description  text not null default '',
  highlights   text[] not null default '{}',
  is_featured  boolean not null default false,
  is_new       boolean not null default false,
  is_active    boolean not null default true,
  sort_order   int  not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

-- ---------- customers (customer login) ----------
create table if not exists public.customers (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  email          text not null unique,
  phone          text not null default '',
  password_hash  text not null,
  address        jsonb not null default '{}'::jsonb,  -- last used delivery address
  is_blocked     boolean not null default false,
  created_at     timestamptz not null default now(),
  last_login_at  timestamptz
);

-- ---------- coupons ----------
create table if not exists public.coupons (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,30}$'),
  description   text not null default '',
  kind          text not null check (kind in ('percent', 'flat')),
  value         int  not null check (value > 0),
  min_order     int  not null default 0 check (min_order >= 0),
  max_discount  int  check (max_discount is null or max_discount > 0),
  starts_at     timestamptz,
  expires_at    timestamptz,
  usage_limit   int  check (usage_limit is null or usage_limit > 0),
  used_count    int  not null default 0,
  is_active     boolean not null default true,
  show_at_checkout boolean not null default false,
  created_at    timestamptz not null default now()
);
-- For databases made before show_at_checkout existed.
alter table public.coupons add column if not exists show_at_checkout boolean not null default false;

-- ---------- orders ----------
-- items: [{ "productId", "slug", "name", "color", "colorName", "image", "qty", "price", "mrp" }]
create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique,
  customer_id     uuid references public.customers(id) on delete set null,
  customer_name   text not null,
  phone           text not null,
  email           text not null default '',
  address         text not null,
  city            text not null,
  state           text not null,
  pincode         text not null,
  notes           text not null default '',
  items           jsonb not null,
  subtotal        int  not null,
  discount        int  not null default 0,
  coupon_code     text,
  delivery_fee    int  not null default 0,
  total           int  not null,
  payment_method  text not null default 'COD' check (payment_method in ('COD')),
  payment_status  text not null default 'Pending' check (payment_status in ('Pending', 'Paid', 'Refunded')),
  status          text not null default 'Confirmed'
                  check (status in ('Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  admin_note      text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_customer_idx on public.orders(customer_id);

-- ---------- reviews ----------
create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products(id) on delete cascade,
  name         text not null,
  title        text not null default '',
  body         text not null,
  rating       int  not null check (rating between 1 and 5),
  contact      text not null default '',   -- phone or order id, never shown publicly
  customer_id  uuid references public.customers(id) on delete set null,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured  boolean not null default false,  -- shown in the homepage testimonials
  created_at   timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.reviews(product_id, status);
-- For databases made before reviews needed an account.
alter table public.reviews add column if not exists customer_id uuid references public.customers(id) on delete set null;
-- One review per customer per product.
create unique index if not exists reviews_customer_product_uniq
  on public.reviews(customer_id, product_id) where customer_id is not null;

-- ---------- inquiries (contact form) ----------
create table if not exists public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text not null default '',
  email       text not null default '',
  topic       text not null default 'other',
  message     text not null,
  status      text not null default 'unresolved' check (status in ('unresolved', 'resolved')),
  created_at  timestamptz not null default now()
);

-- ---------- hero slides ----------
create table if not exists public.hero_slides (
  id             uuid primary key default gen_random_uuid(),
  eyebrow        text not null default '',
  title          text not null,
  subtitle       text not null default '',
  button_label   text not null default '',
  button_href    text not null default '',
  image_desktop  text not null,
  image_mobile   text not null default '',
  image_alt      text not null default '',
  sort_order     int  not null default 0,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

-- ---------- settings (store, delivery and page content), one row per key ----------
create table if not exists public.settings (
  key         text primary key,
  value       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.settings drop constraint if exists settings_key_check;
alter table public.settings add constraint settings_key_check
  check (key in ('store', 'delivery', 'home', 'about', 'contact'));

-- ---------- triggers ----------
drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories
  for each row execute function public.touch_updated_at();
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------- RLS: on everywhere, no policies ----------
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.customers   enable row level security;
alter table public.coupons     enable row level security;
alter table public.orders      enable row level security;
alter table public.reviews     enable row level security;
alter table public.inquiries   enable row level security;
alter table public.hero_slides enable row level security;
alter table public.settings    enable row level security;

-- ---------- API access: only the server's secret key (service_role) ----------
-- New Supabase projects don't expose new tables to the API automatically.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
revoke all on all tables in schema public from anon, authenticated;

-- ============================================================
-- place_order: checks stock and the coupon, reduces stock and saves the
-- order in one transaction, so two buyers can't both get the last piece.
--
-- p_lines: [{ "productId": uuid, "color": text|null, "qty": int }]
-- Prices are read here from the products table, never from the browser.
-- Returns { "id", "orderNumber", "total" } or raises an exception whose
-- message starts with "ORDER:" and is safe to show to the customer.
-- ============================================================
create or replace function public.place_order(
  p_customer    jsonb,
  p_lines       jsonb,
  p_coupon      text,
  p_customer_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_line        jsonb;
  v_prod        public.products%rowtype;
  v_col         jsonb;
  v_col_idx     int;
  v_qty         int;
  v_items       jsonb := '[]'::jsonb;
  v_subtotal    int := 0;
  v_discount    int := 0;
  v_fee         int := 0;
  v_delivery    jsonb;
  v_cpn         public.coupons%rowtype;
  v_code        text := nullif(upper(trim(coalesce(p_coupon, ''))), '');
  v_order_no    text;
  v_new_id      uuid;
  v_grand       int;
begin
  if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'ORDER: Your cart is empty.';
  end if;

  for v_line in select * from jsonb_array_elements(p_lines) loop
    v_qty := (v_line->>'qty')::int;
    if v_qty is null or v_qty < 1 or v_qty > 10 then
      raise exception 'ORDER: Please check the quantities in your cart.';
    end if;

    -- Products in a hidden category are hidden from the shop, so they can't be ordered either.
    select * into v_prod from public.products pr
      where pr.id = (v_line->>'productId')::uuid and pr.is_active
        and (pr.category_id is null
             or exists (select 1 from public.categories cat where cat.id = pr.category_id and cat.is_active))
      for update of pr;
    if not found then
      raise exception 'ORDER: A product in your cart is no longer available.';
    end if;

    if jsonb_array_length(v_prod.colors) > 0 then
      select e, i - 1 into v_col, v_col_idx
        from jsonb_array_elements(v_prod.colors) with ordinality as t(e, i)
        where e->>'id' = v_line->>'color';
      if v_col is null then
        raise exception 'ORDER: Please choose a colour for %.', v_prod.name;
      end if;
      if coalesce((v_col->>'stock')::int, 0) <= 0 then
        raise exception 'ORDER: % (%) is out of stock.', v_prod.name, v_col->>'name';
      end if;
      if coalesce((v_col->>'stock')::int, 0) < v_qty then
        raise exception 'ORDER: Only % left of % (%).', coalesce((v_col->>'stock')::int, 0), v_prod.name, v_col->>'name';
      end if;
      update public.products
        set colors = jsonb_set(colors, array[v_col_idx::text, 'stock'],
                               to_jsonb(coalesce((v_col->>'stock')::int, 0) - v_qty))
        where id = v_prod.id;
    else
      if v_prod.stock <= 0 then
        raise exception 'ORDER: % is out of stock.', v_prod.name;
      end if;
      if v_prod.stock < v_qty then
        raise exception 'ORDER: Only % left of %.', v_prod.stock, v_prod.name;
      end if;
      update public.products set stock = stock - v_qty where id = v_prod.id;
      v_col := null;
    end if;

    v_items := v_items || jsonb_build_object(
      'productId', v_prod.id,
      'slug', v_prod.slug,
      'name', v_prod.name,
      'color', v_col->>'id',
      'colorName', v_col->>'name',
      'image', coalesce(v_col->'images'->>0, v_prod.images[1], ''),
      'qty', v_qty,
      'price', v_prod.price,
      'mrp', v_prod.mrp
    );
    v_subtotal := v_subtotal + v_prod.price * v_qty;
    v_col := null;
  end loop;

  -- coupon
  if v_code is not null then
    select * into v_cpn from public.coupons where coupons.code = v_code for update;
    if not found or not v_cpn.is_active
       or (v_cpn.starts_at is not null and v_cpn.starts_at > now())
       or (v_cpn.expires_at is not null and v_cpn.expires_at < now()) then
      raise exception 'ORDER: The coupon % is not valid.', v_code;
    end if;
    if v_cpn.usage_limit is not null and v_cpn.used_count >= v_cpn.usage_limit then
      raise exception 'ORDER: The coupon % has been fully used.', v_code;
    end if;
    if v_subtotal < v_cpn.min_order then
      raise exception 'ORDER: The coupon % needs an order of at least ₹%.', v_code, v_cpn.min_order;
    end if;
    if v_cpn.kind = 'percent' then
      v_discount := floor(v_subtotal * least(v_cpn.value, 100) / 100.0);
    else
      v_discount := v_cpn.value;
    end if;
    if v_cpn.max_discount is not null then v_discount := least(v_discount, v_cpn.max_discount); end if;
    v_discount := least(v_discount, v_subtotal);
    update public.coupons set used_count = used_count + 1 where id = v_cpn.id;
  end if;

  -- delivery: flat fee, free at or above the threshold (after discount)
  select value into v_delivery from public.settings where key = 'delivery';
  v_fee := coalesce((v_delivery->>'flatFee')::int, 0);
  if coalesce((v_delivery->>'freeAbove')::int, 0) > 0
     and v_subtotal - v_discount >= (v_delivery->>'freeAbove')::int then
    v_fee := 0;
  end if;

  v_grand := v_subtotal - v_discount + v_fee;
  v_order_no := 'AE-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-'
              || upper(substr(md5(gen_random_uuid()::text), 1, 5));

  insert into public.orders (
    order_number, customer_id, customer_name, phone, email, address, city, state,
    pincode, notes, items, subtotal, discount, coupon_code, delivery_fee, total
  ) values (
    v_order_no, p_customer_id,
    p_customer->>'name', p_customer->>'phone', coalesce(p_customer->>'email', ''),
    p_customer->>'address', p_customer->>'city', p_customer->>'state',
    p_customer->>'pincode', coalesce(p_customer->>'notes', ''),
    v_items, v_subtotal, v_discount, case when v_discount > 0 then v_code end, v_fee, v_grand
  ) returning id into v_new_id;

  return jsonb_build_object('id', v_new_id, 'orderNumber', v_order_no, 'total', v_grand);
end $$;

-- ============================================================
-- set_order_status: changes the status and puts stock back when an order
-- is cancelled (or takes it out again if a cancelled order is reopened).
-- ============================================================
create or replace function public.set_order_status(p_order uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  o     public.orders%rowtype;
  item  jsonb;
  dir   int;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Order not found'; end if;
  if o.status = p_status then return; end if;

  dir := case
    when p_status = 'Cancelled' then 1    -- give stock back
    when o.status = 'Cancelled' then -1   -- reopened: take it out again
    else 0 end;

  if dir <> 0 then
    -- Reopening takes the items out of stock again: only if they are still there.
    if dir = -1 then
      for item in select * from jsonb_array_elements(o.items) loop
        if item->>'color' is not null then
          if coalesce((select (e->>'stock')::int
                         from public.products p, jsonb_array_elements(p.colors) e
                        where p.id = (item->>'productId')::uuid and e->>'id' = item->>'color'), 0)
             < (item->>'qty')::int then
            raise exception 'ORDER: Not enough stock to reopen: % (%). Add stock first.', item->>'name', item->>'colorName';
          end if;
        elsif coalesce((select stock from public.products where id = (item->>'productId')::uuid), 0)
              < (item->>'qty')::int then
          raise exception 'ORDER: Not enough stock to reopen: %. Add stock first.', item->>'name';
        end if;
      end loop;
    end if;

    -- A cancelled order gives its coupon use back; reopening takes it again.
    if o.coupon_code is not null then
      update public.coupons
        set used_count = greatest(0, used_count - dir)
        where code = o.coupon_code;
    end if;

    for item in select * from jsonb_array_elements(o.items) loop
      if item->>'color' is not null then
        update public.products p
          set colors = (
            select coalesce(jsonb_agg(
              case when e->>'id' = item->>'color'
                then jsonb_set(e, '{stock}', to_jsonb(greatest(0, coalesce((e->>'stock')::int, 0) + dir * (item->>'qty')::int)))
                else e end order by i), '[]'::jsonb)
            from jsonb_array_elements(p.colors) with ordinality as t(e, i))
          where p.id = (item->>'productId')::uuid;
      else
        update public.products
          set stock = greatest(0, stock + dir * (item->>'qty')::int)
          where id = (item->>'productId')::uuid;
      end if;
    end loop;
  end if;

  update public.orders set status = p_status where id = p_order;
end $$;

-- Only the server (service role) may call these.
revoke all on function public.place_order(jsonb, jsonb, text, uuid) from public, anon, authenticated;
revoke all on function public.set_order_status(uuid, text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, text, uuid) to service_role;
grant execute on function public.set_order_status(uuid, text) to service_role;
