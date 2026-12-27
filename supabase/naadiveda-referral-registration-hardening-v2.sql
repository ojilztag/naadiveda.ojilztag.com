-- NAADIVEDA referral registration hardening (apply after naadiveda-registration-referral-migration.sql)
-- Each referral is a separately completed registration using a valid Referral ID.
-- Invited names or manually entered referral-person rows do not affect the registered referral count.

create or replace function public.nd_register_referral_group(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  v_name text;
  v_phone text;
  v_pin text;
  v_code char(6);
  v_owner public.nd_registrations%rowtype;
  v_referrer public.nd_registrations%rowtype;
  v_count integer := 0;
begin
  v_name := nullif(trim(p->>'full_name'), '');
  v_phone := right(regexp_replace(coalesce(p->>'phone',''), '[^0-9]', '', 'g'), 10);
  v_pin := regexp_replace(coalesce(p->>'pin_code',''), '[^0-9]', '', 'g');

  if v_name is null or length(v_phone) <> 10 or length(v_pin) <> 6
     or p->>'gender' not in ('Male','Female')
     or nullif(trim(p->>'location'),'') is null then
    raise exception 'Please provide valid registration details';
  end if;

  if coalesce(p->'consent'->>'completed','false') <> 'true' then
    raise exception 'Registration consent is required';
  end if;

  if nullif(trim(p->>'referrer_code'), '') is not null then
    select * into v_referrer
    from public.nd_registrations
    where referral_id = trim(p->>'referrer_code');

    if not found then
      raise exception 'Referral ID was not found';
    end if;
    if v_referrer.phone_normalized = v_phone then
      raise exception 'You cannot use your own Referral ID';
    end if;
  end if;

  loop
    v_code := lpad((floor(random()*900000)+100000)::bigint::text, 6, '0')::char(6);
    exit when not exists (
      select 1 from public.nd_registrations where referral_id = v_code
    );
  end loop;

  insert into public.nd_registrations
    (full_name, gender, phone_normalized, location, pin_code, referral_id,
     referred_by_registration_id, consent_snapshot)
  values
    (v_name, p->>'gender', v_phone, trim(p->>'location'), v_pin, v_code,
     v_referrer.id, p->'consent')
  on conflict (phone_normalized) do nothing
  returning * into v_owner;

  if v_owner.id is null then
    raise exception 'This mobile number is already registered. Please contact NAADIVEDA for help.';
  end if;

  if v_referrer.id is not null then
    select count(*)::integer into v_count
    from public.nd_registrations
    where referred_by_registration_id = v_referrer.id;
  end if;

  return jsonb_build_object(
    'registration_id', v_owner.id,
    'referral_id', v_owner.referral_id,
    'referrer_registration_id', v_referrer.id,
    'referral_count', v_count
  );
end;
$$;

revoke all on function public.nd_register_referral_group(jsonb) from public;
grant execute on function public.nd_register_referral_group(jsonb) to anon, authenticated;
