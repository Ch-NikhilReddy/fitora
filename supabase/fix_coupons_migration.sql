-- ============================================================
-- FIX: "Cannot coerce the result to a single JSON object"
-- Run this ENTIRE script in your Supabase SQL Editor (Dashboard → SQL Editor → New query → Paste all → Run)
-- ============================================================

-- 1. Create coupons table (if not exists)
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  discount_type text not null default 'percentage' check (discount_type = 'percentage'),
  discount_value numeric(5,2) not null check (discount_value > 0 and discount_value <= 100),
  is_active boolean not null default true,
  starts_at timestamptz,
  expires_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  per_user_limit integer not null default 1 check (per_user_limit > 0),
  minimum_order_amount numeric(12,2) not null default 0 check (minimum_order_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists coupons_normalized_code_idx on public.coupons (lower(btrim(code)));

-- 2. Create coupon_usages table (if not exists)
create table if not exists public.coupon_usages (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  order_id uuid not null unique references public.orders(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists coupon_usages_customer_idx on public.coupon_usages (coupon_id, user_id);

-- 3. Add coupon columns to orders table (if not exists)
do $$
begin
  if not exists (select 1 from information_schema.columns where table_name = 'orders' and column_name = 'coupon_id') then
    alter table public.orders add column coupon_id uuid references public.coupons(id) on delete set null;
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'orders' and column_name = 'coupon_code') then
    alter table public.orders add column coupon_code text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'orders' and column_name = 'discount_type') then
    alter table public.orders add column discount_type text;
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'orders' and column_name = 'discount_value') then
    alter table public.orders add column discount_value numeric(5,2);
  end if;
  if not exists (select 1 from information_schema.columns where table_name = 'orders' and column_name = 'discount_amount') then
    alter table public.orders add column discount_amount numeric(12,2) not null default 0;
  end if;
end $$;

-- 4. Enable RLS on coupons
alter table public.coupons enable row level security;
alter table public.coupon_usages enable row level security;

-- 5. Coupons admin policy
drop policy if exists "Admins can manage coupons" on public.coupons;
create policy "Admins can manage coupons" on public.coupons
for all to authenticated
using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

drop policy if exists "Admins can read coupon usages" on public.coupon_usages;
create policy "Admins can read coupon usages" on public.coupon_usages
for select to authenticated
using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin');

-- ============================================================
-- CRITICAL: Drop ALL old overloads BEFORE creating new functions.
-- This is what prevents the "Cannot coerce" error.
-- ============================================================

-- Drop ALL possible overloads of get_checkout_discount
drop function if exists public.get_checkout_discount(numeric, text);
drop function if exists public.get_checkout_discount(numeric);

-- Drop ALL possible overloads of create_order (old 2-arg AND any prior 3-arg)
drop function if exists public.create_order(uuid, jsonb);
drop function if exists public.create_order(uuid, jsonb, text);

-- 6. Create get_checkout_discount (single canonical signature)
create or replace function public.get_checkout_discount(
  p_subtotal numeric,
  p_coupon_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_coupon public.coupons%rowtype;
  v_user_id uuid := auth.uid();
  v_coupon_discount numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_first_order boolean;
begin
  if v_user_id is null then raise exception 'You must be signed in to apply a discount'; end if;
  if p_subtotal is null or p_subtotal < 0 then raise exception 'Invalid order subtotal'; end if;

  select not exists (
    select 1 from public.orders where user_id = v_user_id and status <> 'cancelled'
  ) into v_first_order;

  if nullif(btrim(p_coupon_code), '') is not null then
    select * into v_coupon from public.coupons
    where lower(btrim(code)) = lower(btrim(p_coupon_code));
    if not found then raise exception 'Invalid coupon code'; end if;
    if not v_coupon.is_active then raise exception 'This coupon is currently inactive'; end if;
    if v_coupon.starts_at is not null and v_coupon.starts_at > now() then raise exception 'This coupon is not active yet'; end if;
    if v_coupon.expires_at is not null and v_coupon.expires_at <= now() then raise exception 'This coupon has expired'; end if;
    if v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then raise exception 'This coupon has reached its usage limit'; end if;
    if p_subtotal < v_coupon.minimum_order_amount then raise exception 'Minimum order amount is ₹% ', v_coupon.minimum_order_amount; end if;
    if (select count(*) from public.coupon_usages where coupon_id = v_coupon.id and user_id = v_user_id) >= v_coupon.per_user_limit then raise exception 'You have already used this coupon'; end if;
    v_coupon_discount := round(p_subtotal * v_coupon.discount_value / 100, 2);
  end if;

  if v_coupon_discount > 0 then
    v_discount := v_coupon_discount;
  elsif v_first_order then
    v_discount := round(p_subtotal * 10 / 100, 2);
  end if;

  return jsonb_build_object(
    'couponCode', case when v_coupon_discount > 0 then upper(btrim(p_coupon_code)) else null end,
    'discountType', case when v_coupon_discount > 0 then 'percentage' when v_first_order then 'first_order' else null end,
    'discountValue', case when v_coupon_discount > 0 then v_coupon.discount_value when v_first_order then 10 else 0 end,
    'discountAmount', v_discount,
    'firstOrderEligible', v_first_order,
    'couponApplied', v_coupon_discount > 0
  );
end;
$$;

revoke all on function public.get_checkout_discount(numeric, text) from public;
grant execute on function public.get_checkout_discount(numeric, text) to authenticated;

-- 7. Create create_order (single canonical signature with optional coupon)
create or replace function public.create_order(
  p_address_id uuid,
  p_items jsonb,
  p_coupon_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_address public.addresses%rowtype;
  v_product public.products%rowtype;
  v_coupon public.coupons%rowtype;
  v_item jsonb;
  v_option jsonb;
  v_selected_weight text;
  v_unit_price numeric(12,2);
  v_quantity integer;
  v_subtotal numeric(12,2) := 0;
  v_delivery numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_first_order boolean;
  v_order_id uuid;
  v_order_number text;
begin
  if v_user_id is null then raise exception 'You must be signed in to place an order'; end if;
  select * into v_address from public.addresses where id = p_address_id and user_id = v_user_id;
  if not found then raise exception 'The selected delivery address is invalid'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Your cart is empty'; end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'Too many different products in one order'; end if;

  select not exists (select 1 from public.orders where user_id = v_user_id and status <> 'cancelled') into v_first_order;
  v_order_number := 'FTR-' || lpad(nextval('public.order_number_seq')::text, 6, '0');
  insert into public.orders (order_number, user_id, address_id, address_snapshot, subtotal, delivery, total)
  values (v_order_number, v_user_id, p_address_id, jsonb_build_object(
    'fullName', v_address.full_name, 'phone', v_address.phone, 'house', v_address.house,
    'street', v_address.street, 'area', v_address.area, 'landmark', v_address.landmark,
    'city', v_address.city, 'state', v_address.state, 'pincode', v_address.pincode, 'notes', v_address.notes
  ), 0, 0, 0) returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) loop
    begin v_quantity := (v_item ->> 'quantity')::integer; exception when others then raise exception 'An item has an invalid quantity'; end;
    if v_quantity < 1 or v_quantity > 100 then raise exception 'Item quantities must be between 1 and 100'; end if;
    begin
      select * into v_product from public.products where id = (v_item ->> 'product_id')::uuid for update;
    exception when invalid_text_representation then raise exception 'A product in your cart is not available from the live catalog'; end;
    if not found or not v_product.is_active then raise exception 'A product in your cart is no longer available'; end if;
    if v_product.stock_quantity < v_quantity then raise exception '% only has % unit(s) left', v_product.name, v_product.stock_quantity; end if;
    v_selected_weight := nullif(btrim(v_item ->> 'selected_weight'), '');
    v_unit_price := v_product.price;
    if jsonb_typeof(v_product.specifications -> '__weightOptions') = 'array' and jsonb_array_length(v_product.specifications -> '__weightOptions') > 0 then
      select option into v_option from jsonb_array_elements(v_product.specifications -> '__weightOptions') option where option ->> 'weight' = v_selected_weight limit 1;
      if v_option is null then raise exception 'Select an available pack size for %', v_product.name; end if;
      v_unit_price := (v_option ->> 'price')::numeric(12,2);
    end if;
    insert into public.order_items (order_id, product_id, product_name, product_image, sku, selected_weight, unit_price, quantity, line_total)
    values (v_order_id, v_product.id, v_product.name, v_product.image, v_product.sku, v_selected_weight, v_unit_price, v_quantity, v_unit_price * v_quantity);
    update public.products set stock_quantity = stock_quantity - v_quantity where id = v_product.id;
    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
  end loop;

  if nullif(btrim(p_coupon_code), '') is not null then
    select * into v_coupon from public.coupons where lower(btrim(code)) = lower(btrim(p_coupon_code)) for update;
    if not found then raise exception 'Invalid coupon code'; end if;
    if not v_coupon.is_active then raise exception 'This coupon is currently inactive'; end if;
    if v_coupon.starts_at is not null and v_coupon.starts_at > now() then raise exception 'This coupon is not active yet'; end if;
    if v_coupon.expires_at is not null and v_coupon.expires_at <= now() then raise exception 'This coupon has expired'; end if;
    if v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then raise exception 'This coupon has reached its usage limit'; end if;
    if v_subtotal < v_coupon.minimum_order_amount then raise exception 'Minimum order amount is ₹% ', v_coupon.minimum_order_amount; end if;
    if (select count(*) from public.coupon_usages where coupon_id = v_coupon.id and user_id = v_user_id) >= v_coupon.per_user_limit then raise exception 'You have already used this coupon'; end if;
    v_discount := round(v_subtotal * v_coupon.discount_value / 100, 2);
  elsif v_first_order then
    v_discount := round(v_subtotal * 10 / 100, 2);
  end if;
  v_delivery := case when v_subtotal >= 1500 then 0 else 50 end;
  update public.orders set subtotal = v_subtotal, delivery = v_delivery, discount_amount = v_discount,
    coupon_id = case when v_discount > 0 and v_coupon.id is not null then v_coupon.id else null end,
    coupon_code = case when v_discount > 0 and v_coupon.id is not null then upper(btrim(p_coupon_code)) else null end,
    discount_type = case when v_coupon.id is not null then 'percentage' when v_first_order then 'first_order' else null end,
    discount_value = case when v_coupon.id is not null then v_coupon.discount_value when v_first_order then 10 else null end,
    total = v_subtotal - v_discount + v_delivery, updated_at = now() where id = v_order_id;
  if v_coupon.id is not null then
    insert into public.coupon_usages (coupon_id, user_id, order_id) values (v_coupon.id, v_user_id, v_order_id);
    update public.coupons set used_count = used_count + 1, updated_at = now() where id = v_coupon.id;
  end if;
  return jsonb_build_object('id', v_order_id, 'order_number', v_order_number, 'subtotal', v_subtotal, 'delivery', v_delivery, 'discount_amount', v_discount, 'total', v_subtotal - v_discount + v_delivery);
end;
$$;

revoke all on function public.create_order(uuid, jsonb, text) from public;
grant execute on function public.create_order(uuid, jsonb, text) to authenticated;

-- 8. Force PostgREST to reload schema
notify pgrst, 'reload schema';
