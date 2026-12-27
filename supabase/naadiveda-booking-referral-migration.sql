-- NAADIVEDA booking + referral foundation (additive; preserves existing tables)
create extension if not exists pgcrypto;

create table if not exists public.nd_customers (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 phone_normalized text not null unique,
 gender text,
 age integer,
 referral_code char(6) unique,
 created_at timestamptz not null default now()
);

create table if not exists public.nd_bookings (
 id uuid primary key default gen_random_uuid(),
 booking_code text not null unique,
 customer_id uuid not null references public.nd_customers(id),
 care_type text not null,
 selected_areas jsonb not null default '[]'::jsonb,
 service_amount integer not null,
 preferred_date date,
 address text,
 pin_code text,
 requirements jsonb not null default '{}'::jsonb,
 referred_by_customer_id uuid references public.nd_customers(id),
 referral_code_used char(6),
 booking_status text not null default 'enquiry',
 consent_version text not null,
 consent_snapshot jsonb not null,
 consented_at timestamptz not null default now(),
 consent_pdf_path text,
 created_at timestamptz not null default now()
);

create table if not exists public.nd_referral_events (
 id uuid primary key default gen_random_uuid(),
 referrer_customer_id uuid not null references public.nd_customers(id),
 referred_customer_id uuid not null references public.nd_customers(id),
 booking_id uuid not null references public.nd_bookings(id),
 referral_date date not null default (timezone('Asia/Kolkata', now()))::date,
 created_at timestamptz not null default now(),
 unique(referrer_customer_id, referred_customer_id, referral_date)
);

create table if not exists public.nd_referral_benefit_reviews (
 id uuid primary key default gen_random_uuid(),
 referrer_customer_id uuid not null references public.nd_customers(id),
 referral_date date not null,
 care_type text not null,
 distinct_referrals integer not null,
 eligible_discount integer not null default 0,
 approval_status text not null default 'pending',
 admin_note text,
 approved_by uuid,
 approved_at timestamptz,
 unique(referrer_customer_id, referral_date, care_type)
);

create table if not exists public.nd_admin_audit (
 id bigint generated always as identity primary key,
 admin_user_id uuid,
 action text not null,
 record_type text not null,
 record_id text,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);

create or replace function public.nd_generate_referral_code()
returns char(6) language plpgsql security definer set search_path=public as $$
declare v_code char(6);
begin
 loop
  v_code := lpad((floor(random()*900000)+100000)::bigint::text,6,'0')::char(6);
  exit when not exists(select 1 from public.nd_customers where referral_code=v_code);
 end loop;
 return v_code;
end; $$;

create or replace function public.nd_submit_booking(p jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
 v_phone text; v_name text; v_customer public.nd_customers%rowtype;
 v_referrer public.nd_customers%rowtype; v_booking public.nd_bookings%rowtype;
 v_booking_code text; v_ref text;
begin
 v_name := nullif(trim(p->>'name'),'');
 v_phone := regexp_replace(coalesce(p->>'phone',''), '[^0-9]', '', 'g');
 if v_name is null or length(v_phone)<10 then raise exception 'Valid name and phone are required'; end if;
 v_phone := right(v_phone,10);
 insert into public.nd_customers(full_name,phone_normalized,gender,age,referral_code)
 values(v_name,v_phone,p->>'gender',nullif(p->>'age','')::int,public.nd_generate_referral_code())
 on conflict(phone_normalized) do update set full_name=excluded.full_name,gender=coalesce(excluded.gender,nd_customers.gender),age=coalesce(excluded.age,nd_customers.age)
 returning * into v_customer;
 v_ref := nullif(trim(p->>'referral_code'),'');
 if v_ref is not null then
  select * into v_referrer from public.nd_customers where referral_code=v_ref;
  if found and v_referrer.id<>v_customer.id then
   -- One referrer cannot self-refer; same referred customer is counted once per India-local date.
   null;
  else v_ref := null; end if;
 end if;
 v_booking_code := 'ND-'||to_char(timezone('Asia/Kolkata',now()),'YYMMDD')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
 insert into public.nd_bookings(booking_code,customer_id,care_type,selected_areas,service_amount,preferred_date,address,pin_code,requirements,referred_by_customer_id,referral_code_used,consent_version,consent_snapshot,consented_at)
 values(v_booking_code,v_customer.id,p->>'care_type',coalesce(p->'selected_areas','[]'::jsonb),(p->>'service_amount')::int,nullif(p->>'preferred_date','')::date,p->>'address',p->>'pin_code',coalesce(p->'requirements','{}'::jsonb),case when v_ref is not null then v_referrer.id end,v_ref,p->>'consent_version',coalesce(p->'consent_snapshot','{}'::jsonb),now())
 returning * into v_booking;
 if v_ref is not null then
  insert into public.nd_referral_events(referrer_customer_id,referred_customer_id,booking_id)
  values(v_referrer.id,v_customer.id,v_booking.id)
  on conflict(referrer_customer_id,referred_customer_id,referral_date) do nothing;
 end if;
 return jsonb_build_object('booking_id',v_booking.id,'booking_code',v_booking.booking_code,'customer_id',v_customer.id,'referral_code',v_customer.referral_code,'referral_linked',v_ref is not null);
end; $$;

revoke all on function public.nd_submit_booking(jsonb) from public;
grant execute on function public.nd_submit_booking(jsonb) to anon, authenticated;

alter table public.nd_customers enable row level security;
alter table public.nd_bookings enable row level security;
alter table public.nd_referral_events enable row level security;
alter table public.nd_referral_benefit_reviews enable row level security;
alter table public.nd_admin_audit enable row level security;

do $$ declare t text; begin
 foreach t in array array['nd_customers','nd_bookings','nd_referral_events','nd_referral_benefit_reviews','nd_admin_audit'] loop
  execute format('drop policy if exists "nd_admin_all" on public.%I',t);
  execute format('create policy "nd_admin_all" on public.%I for all to authenticated using ((auth.jwt()->''app_metadata''->>''role'')=''admin'') with check ((auth.jwt()->''app_metadata''->>''role'')=''admin'')',t);
 end loop;
end $$;

grant select, update on public.nd_customers, public.nd_bookings, public.nd_referral_events, public.nd_referral_benefit_reviews, public.nd_admin_audit to authenticated;
grant usage, select on all sequences in schema public to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('naadiveda-consents','naadiveda-consents',false,10485760,array['application/pdf'])
on conflict(id) do nothing;

drop policy if exists "nd_consent_admin_read" on storage.objects;
create policy "nd_consent_admin_read" on storage.objects for select to authenticated
using (bucket_id='naadiveda-consents' and (auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "nd_consent_admin_write" on storage.objects;
create policy "nd_consent_admin_write" on storage.objects for insert to authenticated
with check (bucket_id='naadiveda-consents' and (auth.jwt()->'app_metadata'->>'role')='admin');

-- Public booking submission uses the RPC above. Consent PDF upload is deliberately
-- admin-only until a server-side signed-upload flow is configured; never expose service_role keys.
