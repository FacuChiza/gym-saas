-- Paso 2: planes, socios, pagos (con recibo interno) y carnet.

create type public.payment_method as enum ('cash', 'transfer', 'mercadopago');

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  price integer not null check (price >= 0),
  duration_days integer not null default 30 check (duration_days between 1 and 366),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index plans_gym_idx on public.plans (gym_id);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  dni text check (dni is null or dni ~ '^[0-9]{6,9}$'),
  email text,
  phone text check (phone is null or phone ~ '^[0-9]{8,15}$'),
  birth_date date,
  plan_id uuid references public.plans (id) on delete set null,
  notes text,
  card_token uuid not null default gen_random_uuid() unique,
  joined_at date not null default current_date,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (gym_id, dni),
  unique (gym_id, user_id)
);
create index members_gym_idx on public.members (gym_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete set null,
  plan_name text not null,
  amount integer not null check (amount >= 0),
  method public.payment_method not null,
  paid_at date not null default current_date,
  period_start date not null,
  period_end date not null check (period_end >= period_start),
  receipt_number integer not null,
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (gym_id, receipt_number)
);
create index payments_member_idx on public.payments (member_id, period_end desc);
create index payments_gym_paid_idx on public.payments (gym_id, paid_at);

-- Estado de cada socio: hasta cuándo tiene la cuota paga.
create view public.member_status with (security_invoker = true) as
select
  m.id as member_id,
  m.gym_id,
  max(p.period_end) as paid_until,
  case
    when m.archived_at is not null then 'archived'
    when max(p.period_end) is null then 'never_paid'
    when max(p.period_end) < current_date then 'expired'
    when max(p.period_end) <= current_date + 7 then 'expiring'
    else 'active'
  end as status
from public.members m
left join public.payments p on p.member_id = m.id
group by m.id;

-- Registrar un pago: calcula el período (encadenado al anterior si todavía estaba vigente) y el número de recibo.
create function public.register_payment(
  p_member_id uuid,
  p_plan_id uuid,
  p_amount integer,
  p_method public.payment_method,
  p_paid_at date default current_date,
  p_notes text default null
)
returns public.payments
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member public.members;
  v_plan public.plans;
  v_last_end date;
  v_start date;
  v_number integer;
  v_payment public.payments;
begin
  select * into v_member from public.members where id = p_member_id;
  if v_member.id is null
     or not public.has_gym_role(v_member.gym_id, array['owner']::public.gym_role[]) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into v_plan from public.plans where id = p_plan_id and gym_id = v_member.gym_id;
  if v_plan.id is null then
    raise exception 'plan not found' using errcode = 'P0002';
  end if;

  -- Serializa los recibos del gym.
  perform pg_advisory_xact_lock(hashtext(v_member.gym_id::text));

  select max(period_end) into v_last_end from public.payments where member_id = p_member_id;
  v_start := greatest(p_paid_at, coalesce(v_last_end + 1, p_paid_at));
  select coalesce(max(receipt_number), 0) + 1 into v_number from public.payments where gym_id = v_member.gym_id;

  insert into public.payments (
    gym_id, member_id, plan_id, plan_name, amount, method, paid_at,
    period_start, period_end, receipt_number, notes, created_by
  ) values (
    v_member.gym_id, p_member_id, v_plan.id, v_plan.name, p_amount, p_method, p_paid_at,
    v_start, v_start + v_plan.duration_days - 1, v_number, p_notes, (select auth.uid())
  ) returning * into v_payment;

  update public.members set plan_id = v_plan.id where id = p_member_id;
  return v_payment;
end;
$$;

-- Verificación pública del carnet (lo escanea recepción). Expone lo mínimo.
create function public.verify_card(p_token uuid)
returns table (first_name text, gym_name text, brand_color text, paid_until date, valid boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    split_part(m.full_name, ' ', 1),
    g.name,
    g.brand_color,
    max(p.period_end),
    coalesce(max(p.period_end) >= current_date, false) and m.archived_at is null
  from public.members m
  join public.gyms g on g.id = m.gym_id
  left join public.payments p on p.member_id = m.id
  where m.card_token = p_token
  group by m.id, g.id;
$$;

revoke execute on function public.register_payment(uuid, uuid, integer, public.payment_method, date, text) from public, anon;
grant execute on function public.register_payment(uuid, uuid, integer, public.payment_method, date, text) to authenticated;
grant execute on function public.verify_card(uuid) to anon, authenticated;

alter table public.plans enable row level security;
alter table public.members enable row level security;
alter table public.payments enable row level security;

create policy "plans: gym lee" on public.plans
  for select to authenticated using (public.is_gym_user(gym_id));
create policy "plans: dueño gestiona" on public.plans
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));

create policy "members: staff lee" on public.members
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "members: socio se ve" on public.members
  for select to authenticated using (user_id = (select auth.uid()));
create policy "members: dueño gestiona" on public.members
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));

create policy "payments: dueño lee" on public.payments
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));
create policy "payments: socio ve los suyos" on public.payments
  for select to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));
create policy "payments: dueño corrige" on public.payments
  for update to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));
create policy "payments: dueño anula" on public.payments
  for delete to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));
