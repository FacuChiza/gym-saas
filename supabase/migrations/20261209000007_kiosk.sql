-- Kiosco de autoingreso: una tablet en la entrada donde el socio pone su DNI
-- (o apoya un llavero RFID). Funciona sin login con un link secreto por gimnasio.

alter table public.gyms add column kiosk_token uuid not null default gen_random_uuid();
create unique index gyms_kiosk_token_idx on public.gyms (kiosk_token);

-- Código de llavero o tarjeta RFID (lo que "tipea" el lector USB).
alter table public.members add column access_code text check (access_code is null or access_code ~ '^[A-Za-z0-9]{4,32}$');
create unique index members_access_code_idx on public.members (gym_id, access_code) where access_code is not null;

create or replace function public.kiosk_info(p_token uuid)
returns table (gym_name text, brand_color text, logo_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select g.name, g.brand_color, g.logo_url from public.gyms g where g.kiosk_token = p_token;
$$;

-- Devuelve solo nombre de pila y estado: es lo mínimo que tiene que ver el socio en la pantalla.
create or replace function public.kiosk_check_in(p_token uuid, p_code text)
returns table (first_name text, status text, paid_until date, repeated boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_gym uuid;
  v_member public.members%rowtype;
  v_status text;
  v_until date;
  v_repeated boolean;
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  select id into v_gym from public.gyms where kiosk_token = p_token;
  if v_gym is null or length(v_code) < 4 then
    return;
  end if;

  select * into v_member from public.members m
  where m.gym_id = v_gym and m.archived_at is null
    and (m.dni = v_code or upper(m.access_code) = v_code)
  limit 1;
  if not found then
    return;
  end if;

  select s.status, s.paid_until into v_status, v_until from public.member_status s where s.member_id = v_member.id;
  v_status := coalesce(v_status, 'never_paid');

  select exists (
    select 1 from public.checkins c
    where c.member_id = v_member.id and c.checked_at > now() - interval '60 minutes'
  ) into v_repeated;

  if not v_repeated then
    insert into public.checkins (gym_id, member_id, status) values (v_gym, v_member.id, v_status);
  end if;

  return query select split_part(v_member.full_name, ' ', 1), v_status, v_until, v_repeated;
end;
$$;

revoke execute on function public.kiosk_info(uuid) from public;
revoke execute on function public.kiosk_check_in(uuid, text) from public;
grant execute on function public.kiosk_info(uuid) to anon, authenticated;
grant execute on function public.kiosk_check_in(uuid, text) to anon, authenticated;
