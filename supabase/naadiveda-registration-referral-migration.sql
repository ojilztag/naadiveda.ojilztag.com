-- NAADIVEDA registration + multi-person referral model (new flow)
create extension if not exists pgcrypto;
create table if not exists public.nd_registrations (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 gender text not null check (gender in ('Male','Female')),
 phone_normalized text not null unique,
 location text not null,
 pin_code char(6) not null,
 referral_id char(6) not null unique,
 referred_by_registration_id uuid references public.nd_registrations(id),
 consent_snapshot jsonb not null,
 created_at timestamptz not null default now()
);
create table if not exists public.nd_referral_people (
 id uuid primary key default gen_random_uuid(),
 owner_registration_id uuid not null references public.nd_registrations(id) on delete cascade,
 full_name text not null,
 gender text not null check (gender in ('Male','Female')),
 phone_normalized text not null,
 location text not null,
 pin_code char(6) not null,
 matched_registration_id uuid references public.nd_registrations(id),
 verification_status text not null default 'pending' check (verification_status in ('pending','verified','duplicate','rejected')),
 created_at timestamptz not null default now(),
 unique(owner_registration_id,phone_normalized)
);
create index if not exists nd_referral_people_owner_idx on public.nd_referral_people(owner_registration_id,created_at);
alter table public.nd_registrations enable row level security;
alter table public.nd_referral_people enable row level security;
drop policy if exists nd_registrations_admin_all on public.nd_registrations;
create policy nd_registrations_admin_all on public.nd_registrations for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists nd_referral_people_admin_all on public.nd_referral_people;
create policy nd_referral_people_admin_all on public.nd_referral_people for all to authenticated using ((auth.jwt()->'app_metadata'->>'role')='admin') with check ((auth.jwt()->'app_metadata'->>'role')='admin');
grant select,update on public.nd_registrations,public.nd_referral_people to authenticated;
create or replace function public.nd_register_referral_group(p jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
 v_name text;v_phone text;v_pin text;v_code char(6);v_owner public.nd_registrations%rowtype;
 v_referrer public.nd_registrations%rowtype;v_item jsonb;v_person_phone text;v_count integer:=0;
begin
 v_name:=nullif(trim(p->>'full_name'),'');
 v_phone:=right(regexp_replace(coalesce(p->>'phone',''),'[^0-9]','','g'),10);
 v_pin:=regexp_replace(coalesce(p->>'pin_code',''),'[^0-9]','','g');
 if v_name is null or length(v_phone)<>10 or length(v_pin)<>6 or p->>'gender' not in ('Male','Female') then raise exception 'Please provide valid registration details';end if;
 if p->'consent'->>'completed'<>'true' then raise exception 'Registration consent is required';end if;
 if nullif(trim(p->>'referrer_code'),'') is not null then
  select * into v_referrer from public.nd_registrations where referral_id=trim(p->>'referrer_code');
  if not found then raise exception 'Referral ID was not found';end if;
 end if;
 loop
  v_code:=lpad((floor(random()*900000)+100000)::bigint::text,6,'0')::char(6);
  exit when not exists(select 1 from public.nd_registrations where referral_id=v_code);
 end loop;
 insert into public.nd_registrations(full_name,gender,phone_normalized,location,pin_code,referral_id,referred_by_registration_id,consent_snapshot)
 values(v_name,p->>'gender',v_phone,trim(p->>'location'),v_pin,v_code,v_referrer.id,p->'consent')
 on conflict(phone_normalized) do update set full_name=excluded.full_name,gender=excluded.gender,location=excluded.location,pin_code=excluded.pin_code
 returning * into v_owner;
 for v_item in select value from jsonb_array_elements(coalesce(p->'referrals','[]'::jsonb)) loop
  v_person_phone:=right(regexp_replace(coalesce(v_item->>'phone',''),'[^0-9]','','g'),10);
  if length(v_person_phone)<>10 or nullif(trim(v_item->>'name'),'') is null or length(regexp_replace(coalesce(v_item->>'pin',''),'[^0-9]','','g'))<>6 then raise exception 'A referral person has incomplete details';end if;
  insert into public.nd_referral_people(owner_registration_id,full_name,gender,phone_normalized,location,pin_code,verification_status)
  values(v_owner.id,trim(v_item->>'name'),v_item->>'gender',v_person_phone,trim(v_item->>'location'),regexp_replace(v_item->>'pin','[^0-9]','','g'),'pending')
  on conflict(owner_registration_id,phone_normalized) do update set full_name=excluded.full_name,gender=excluded.gender,location=excluded.location,pin_code=excluded.pin_code;
  v_count:=v_count+1;
 end loop;
 return jsonb_build_object('registration_id',v_owner.id,'referral_id',v_owner.referral_id,'referral_count',v_count);
end; $$;
revoke all on function public.nd_register_referral_group(jsonb) from public;
grant execute on function public.nd_register_referral_group(jsonb) to anon,authenticated;
