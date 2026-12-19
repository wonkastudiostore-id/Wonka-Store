-- Migrasi PayPal untuk Wonka Store (Supabase project: whale-Store)
-- TIDAK mengubah tabel, trigger, atau fungsi yang sudah ada.
-- Hanya menambah: 1 tabel baru + 1 fungsi baru.

-- 1) Catatan setiap pembayaran PayPal -------------------------------------
create table public.paypal_payments (
  id               bigint generated always as identity primary key,
  -- restrict: catatan uang tidak ikut terhapus diam-diam kalau pesanan dihapus
  order_id         bigint not null references public.orders(id) on delete restrict,
  paypal_order_id  text not null unique,
  capture_id       text,
  amount_idr       integer not null check (amount_idr > 0),
  amount_usd       numeric(10,2) not null check (amount_usd > 0),
  rate             numeric not null check (rate > 0),
  -- created  = order PayPal dibuat, belum dibayar
  -- captured = uang sudah masuk ke PayPal, pesanan belum diproses
  -- settled  = pesanan sudah 'paid' dan koin sudah dibagi
  status           text not null default 'created'
                   check (status in ('created', 'captured', 'settled')),
  created_at       timestamptz not null default now(),
  captured_at      timestamptz
);

create index paypal_payments_order_id_idx on public.paypal_payments(order_id);

-- satu pesanan hanya boleh dibayar satu kali
create unique index paypal_payments_one_paid_per_order
  on public.paypal_payments(order_id)
  where status in ('captured', 'settled');

-- 2) Keamanan: browser TIDAK boleh menulis ke tabel ini -------------------
alter table public.paypal_payments enable row level security;
revoke all on public.paypal_payments from anon, authenticated;
grant select on public.paypal_payments to authenticated;

create policy "buyer or admin read paypal payments"
  on public.paypal_payments for select
  using (
    public.my_role() = 'admin'
    or exists (
      select 1 from public.orders o
      where o.id = paypal_payments.order_id and o.buyer_id = auth.uid()
    )
  );
-- Tidak ada policy insert/update/delete: hanya service role (server Vercel) yang bisa menulis.

-- 3) Fungsi settle: sama seperti confirm_order, tapi dipanggil server ------
--    setelah PayPal memastikan uang masuk. Hanya service_role yang boleh.
create or replace function public.settle_paypal_order(
  p_order_id bigint,
  p_paypal_order_id text,
  p_capture_id text
) returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare o orders%rowtype; pct int; earn int; fee int; aid uuid;
begin
  select * into o from orders where id = p_order_id for update;
  if not found then raise exception 'Pesanan tidak ditemukan'; end if;
  if o.status not in ('pending', 'sent') then
    raise exception 'Status pesanan tidak valid: %', o.status;
  end if;

  perform set_config('app.rpc', '1', true);

  select id into aid from profiles where role = 'admin' limit 1;
  select share_percent into pct from profiles where id = o.seller_id;
  earn := round(o.amount * coalesce(pct, 50) / 100.0);
  fee  := o.amount - earn;

  update orders set status = 'paid', admin_fee = fee, seller_earning = earn
   where id = p_order_id;

  update products set
    sold_count = coalesce(sold_count, 0) + o.qty,
    stock = greatest(coalesce(stock, 0)
              - (case when kind = 'item' then o.qty else 1 end), 0)
   where id = o.product_id;

  update profiles set coins = coins + earn where id = o.seller_id;
  insert into coin_log(user_id, change, note)
    values (o.seller_id, earn, 'Penjualan pesanan ' || p_order_id || ' (PayPal)');

  if aid is not null then
    update profiles set coins = coins + fee where id = aid;
    insert into coin_log(user_id, change, note)
      values (aid, fee, 'Bagian admin pesanan ' || p_order_id || ' (PayPal)');
  end if;

  update paypal_payments
     set status = 'settled', capture_id = coalesce(p_capture_id, capture_id)
   where paypal_order_id = p_paypal_order_id;
end;
$$;

revoke all on function public.settle_paypal_order(bigint, text, text)
  from public, anon, authenticated;
grant execute on function public.settle_paypal_order(bigint, text, text) to service_role;

-- 4) SETELAH migrasi: isi kurs (Rupiah per 1 USD) -- ganti angkanya sendiri!
-- insert into public.settings(key, value) values ('usd_rate', '<ISI_KURS_RUPIAH_PER_1_USD>')
--   on conflict (key) do update set value = excluded.value;
