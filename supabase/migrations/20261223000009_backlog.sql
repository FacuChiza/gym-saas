-- Backlog de diciembre: permisos de recepción, estado de cuenta, gastos, clases con cupo,
-- registro de cargas, suscripciones push, ejercicios propios con foto, admin de plataforma
-- y límite de intentos en el kiosco.

---------------------------------------------------------------------------
-- Recepción
---------------------------------------------------------------------------
create or replace function public.is_gym_user(p_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_gym_role(p_gym_id, array['owner', 'trainer', 'reception', 'member']::public.gym_role[]);
$$;

drop policy "members: staff lee" on public.members;
create policy "members: staff lee" on public.members
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]));
create policy "members: recepción da de alta" on public.members
  for insert to authenticated
  with check (public.has_gym_role(gym_id, array['reception']::public.gym_role[]));
create policy "members: recepción edita" on public.members
  for update to authenticated
  using (public.has_gym_role(gym_id, array['reception']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['reception']::public.gym_role[]));

create policy "payments: recepción lee" on public.payments
  for select to authenticated
  using (public.has_gym_role(gym_id, array['reception']::public.gym_role[]));

drop policy "checkins: staff lee" on public.checkins;
create policy "checkins: staff lee" on public.checkins
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]));
drop policy "checkins: staff registra" on public.checkins;
create policy "checkins: staff registra" on public.checkins
  for insert to authenticated
  with check (public.has_gym_role(gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]));

create policy "profiles: recepción ve los de su gym" on public.profiles
  for select to authenticated
  using (exists (
    select 1 from public.gym_memberships m
    where m.user_id = profiles.id
      and public.has_gym_role(m.gym_id, array['reception']::public.gym_role[])
  ));

-- Dueño y recepción cobran.
create or replace function public.register_payment(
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
     or not public.has_gym_role(v_member.gym_id, array['owner', 'reception']::public.gym_role[]) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into v_plan from public.plans where id = p_plan_id and gym_id = v_member.gym_id;
  if v_plan.id is null then
    raise exception 'plan not found' using errcode = 'P0002';
  end if;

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

---------------------------------------------------------------------------
-- Estado de cuenta: cargos, descuentos y pagos a cuenta, aparte de las cuotas.
-- Una cuota pagada con register_payment queda saldada sola (cargo = pago), así que el
-- saldo solo mira estos movimientos. Saldo positivo = el socio debe.
---------------------------------------------------------------------------
create type public.account_entry_kind as enum ('charge', 'discount', 'payment');

create table public.account_entries (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null,
  member_id uuid not null,
  kind public.account_entry_kind not null,
  amount integer not null check (amount > 0),
  concept text not null check (char_length(concept) between 2 and 120),
  method public.payment_method,
  entry_date date not null default current_date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check ((kind = 'payment') = (method is not null)),
  foreign key (member_id, gym_id) references public.members (id, gym_id) on delete cascade
);
create index account_entries_member_idx on public.account_entries (member_id, entry_date desc);
create index account_entries_gym_idx on public.account_entries (gym_id, entry_date);
create index account_entries_created_by_idx on public.account_entries (created_by);

alter table public.account_entries enable row level security;
create policy "account_entries: dueño gestiona" on public.account_entries
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));
create policy "account_entries: recepción lee" on public.account_entries
  for select to authenticated
  using (public.has_gym_role(gym_id, array['reception']::public.gym_role[]));
create policy "account_entries: recepción carga" on public.account_entries
  for insert to authenticated
  with check (public.has_gym_role(gym_id, array['reception']::public.gym_role[]));
create policy "account_entries: socio ve los suyos" on public.account_entries
  for select to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));

create view public.member_balance with (security_invoker = true) as
select
  e.member_id,
  e.gym_id,
  sum(case e.kind when 'charge' then e.amount else -e.amount end)::integer as balance
from public.account_entries e
group by e.member_id, e.gym_id;

---------------------------------------------------------------------------
-- Gastos del gimnasio (para el resultado mensual). Solo el dueño.
---------------------------------------------------------------------------
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  category text not null check (category in ('rent', 'salaries', 'utilities', 'equipment', 'maintenance', 'marketing', 'taxes', 'other')),
  description text check (description is null or char_length(description) <= 120),
  amount integer not null check (amount > 0),
  spent_at date not null default current_date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index expenses_gym_idx on public.expenses (gym_id, spent_at);
create index expenses_created_by_idx on public.expenses (created_by);

alter table public.expenses enable row level security;
create policy "expenses: dueño gestiona" on public.expenses
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));

---------------------------------------------------------------------------
-- Clases con cupo (grilla semanal) y reservas por fecha.
---------------------------------------------------------------------------
create table public.gym_classes (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  coach text check (coach is null or char_length(coach) <= 60),
  weekday smallint not null check (weekday between 1 and 7),
  start_time time not null,
  duration_min smallint not null default 60 check (duration_min between 15 and 240),
  capacity smallint not null check (capacity between 1 and 500),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, gym_id)
);
create index gym_classes_gym_idx on public.gym_classes (gym_id, weekday, start_time);

create table public.class_bookings (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null,
  class_id uuid not null,
  member_id uuid not null,
  class_date date not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (class_id, class_date, member_id),
  foreign key (class_id, gym_id) references public.gym_classes (id, gym_id) on delete cascade,
  foreign key (member_id, gym_id) references public.members (id, gym_id) on delete cascade
);
create index class_bookings_member_idx on public.class_bookings (member_id, class_date);
create index class_bookings_gym_date_idx on public.class_bookings (gym_id, class_date);
create index class_bookings_class_gym_idx on public.class_bookings (class_id, gym_id);
create index class_bookings_member_gym_idx on public.class_bookings (member_id, gym_id);
create index class_bookings_created_by_idx on public.class_bookings (created_by);

alter table public.gym_classes enable row level security;
alter table public.class_bookings enable row level security;

create policy "gym_classes: gym lee" on public.gym_classes
  for select to authenticated using (public.is_gym_user(gym_id));
create policy "gym_classes: staff gestiona" on public.gym_classes
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));

-- Las altas van por book_class (controla el cupo). Leer y cancelar, por policy.
create policy "class_bookings: staff lee" on public.class_bookings
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]));
create policy "class_bookings: staff cancela" on public.class_bookings
  for delete to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]));
create policy "class_bookings: socio ve las suyas" on public.class_bookings
  for select to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));
create policy "class_bookings: socio cancela las suyas" on public.class_bookings
  for delete to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));

-- Reserva un lugar. Sin p_member_id reserva el socio logueado; con p_member_id lo hace el staff.
create or replace function public.book_class(p_class_id uuid, p_date date, p_member_id uuid default null)
returns public.class_bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class public.gym_classes;
  v_member public.members;
  v_status text;
  v_today date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_booked integer;
  v_booking public.class_bookings;
begin
  select * into v_class from public.gym_classes where id = p_class_id and active;
  if v_class.id is null then
    raise exception 'class not found' using errcode = 'P0002';
  end if;

  if p_member_id is null then
    select * into v_member from public.members
    where gym_id = v_class.gym_id and user_id = (select auth.uid()) and archived_at is null;
    if v_member.id is null then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    select s.status into v_status from public.member_status s where s.member_id = v_member.id;
    if coalesce(v_status, 'never_paid') not in ('active', 'expiring') then
      raise exception 'cuota vencida' using errcode = 'P0001', hint = 'expired';
    end if;
  else
    if not public.has_gym_role(v_class.gym_id, array['owner', 'trainer', 'reception']::public.gym_role[]) then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    select * into v_member from public.members
    where id = p_member_id and gym_id = v_class.gym_id and archived_at is null;
    if v_member.id is null then
      raise exception 'member not found' using errcode = 'P0002';
    end if;
  end if;

  if extract(isodow from p_date)::int <> v_class.weekday or p_date < v_today or p_date > v_today + 14 then
    raise exception 'fecha inválida' using errcode = 'P0001', hint = 'date';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_class_id::text || p_date::text));

  select * into v_booking from public.class_bookings
  where class_id = p_class_id and class_date = p_date and member_id = v_member.id;
  if v_booking.id is not null then
    return v_booking;
  end if;

  select count(*) into v_booked from public.class_bookings where class_id = p_class_id and class_date = p_date;
  if v_booked >= v_class.capacity then
    raise exception 'clase llena' using errcode = 'P0001', hint = 'full';
  end if;

  insert into public.class_bookings (gym_id, class_id, member_id, class_date, created_by)
  values (v_class.gym_id, p_class_id, v_member.id, p_date, (select auth.uid()))
  returning * into v_booking;
  return v_booking;
end;
$$;

-- Lugares ocupados por clase y fecha, visible para cualquiera del gym (el socio no ve quién).
create or replace function public.class_occupancy(p_gym_id uuid, p_from date, p_to date)
returns table (class_id uuid, class_date date, booked bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select b.class_id, b.class_date, count(*)
  from public.class_bookings b
  where public.is_gym_user(p_gym_id)
    and b.gym_id = p_gym_id and b.class_date between p_from and p_to
  group by 1, 2;
$$;

revoke execute on function public.book_class(uuid, date, uuid) from public, anon;
grant execute on function public.book_class(uuid, date, uuid) to authenticated;
revoke execute on function public.class_occupancy(uuid, date, date) from public, anon;
grant execute on function public.class_occupancy(uuid, date, date) to authenticated;

---------------------------------------------------------------------------
-- Registro de cargas del socio (peso, series, repeticiones por ejercicio).
---------------------------------------------------------------------------
create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null,
  member_id uuid not null,
  exercise_id uuid references public.exercises (id) on delete set null,
  exercise_name text not null check (char_length(exercise_name) between 2 and 80),
  logged_on date not null default current_date,
  weight numeric(6, 2) check (weight is null or weight between 0 and 1000),
  sets smallint check (sets is null or sets between 1 and 50),
  reps smallint check (reps is null or reps between 1 and 500),
  notes text check (notes is null or char_length(notes) <= 200),
  created_at timestamptz not null default now(),
  foreign key (member_id, gym_id) references public.members (id, gym_id) on delete cascade
);
create index workout_logs_member_idx on public.workout_logs (member_id, exercise_name, logged_on);
create index workout_logs_member_gym_idx on public.workout_logs (member_id, gym_id);
create index workout_logs_exercise_idx on public.workout_logs (exercise_id);

alter table public.workout_logs enable row level security;
create policy "workout_logs: socio gestiona los suyos" on public.workout_logs
  for all to authenticated
  using (exists (
    select 1 from public.members m
    where m.id = member_id and m.gym_id = workout_logs.gym_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.members m
    where m.id = member_id and m.gym_id = workout_logs.gym_id and m.user_id = (select auth.uid())
  ));
create policy "workout_logs: staff lee" on public.workout_logs
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));

---------------------------------------------------------------------------
-- Suscripciones a notificaciones push (PWA). Cada usuario maneja las suyas.
---------------------------------------------------------------------------
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  gym_id uuid not null references public.gyms (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);
create index push_subscriptions_gym_idx on public.push_subscriptions (gym_id);

alter table public.push_subscriptions enable row level security;
create policy "push_subscriptions: propias" on public.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.is_gym_user(gym_id));

---------------------------------------------------------------------------
-- Fotos de ejercicios propios: entrenadores también suben, solo en {gym}/ejercicios/.
---------------------------------------------------------------------------
create policy "gym-assets: staff sube ejercicios" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'gym-assets'
    and (storage.foldername(name))[2] = 'ejercicios'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner', 'trainer']::public.gym_role[])
  );
create policy "gym-assets: staff borra ejercicios" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'gym-assets'
    and (storage.foldername(name))[2] = 'ejercicios'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner', 'trainer']::public.gym_role[])
  );

---------------------------------------------------------------------------
-- Admin de plataforma (vos, que vendés el sistema): ve todos los gyms y puede suspender.
---------------------------------------------------------------------------
alter table public.gyms add column suspended_at timestamptz;

create table public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;
create policy "platform_admins: verse a sí mismo" on public.platform_admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.platform_admins a where a.user_id = (select auth.uid()));
$$;

create or replace function public.admin_gyms()
returns table (
  id uuid, slug text, name text, created_at timestamptz, suspended_at timestamptz,
  members bigint, active_members bigint, staff bigint, revenue_30d bigint, last_payment date
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  select g.id, g.slug, g.name, g.created_at, g.suspended_at,
    (select count(*) from public.members m where m.gym_id = g.id and m.archived_at is null),
    (select count(*) from public.member_status s where s.gym_id = g.id and s.status in ('active', 'expiring')),
    (select count(*) from public.gym_memberships gm where gm.gym_id = g.id and gm.role <> 'member'),
    (select coalesce(sum(p.amount), 0) from public.payments p where p.gym_id = g.id and p.paid_at >= current_date - 30),
    (select max(p.paid_at) from public.payments p where p.gym_id = g.id)
  from public.gyms g
  order by g.created_at;
end;
$$;

create or replace function public.admin_set_gym_suspended(p_gym_id uuid, p_suspended boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.gyms set suspended_at = case when p_suspended then now() else null end where id = p_gym_id;
end;
$$;

revoke execute on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
revoke execute on function public.admin_gyms() from public, anon;
grant execute on function public.admin_gyms() to authenticated;
revoke execute on function public.admin_set_gym_suspended(uuid, boolean) from public, anon;
grant execute on function public.admin_set_gym_suspended(uuid, boolean) to authenticated;

---------------------------------------------------------------------------
-- Kiosco: límite de intentos fallidos (frena a quien pruebe DNIs al azar) y gyms suspendidos.
---------------------------------------------------------------------------
create table public.kiosk_failures (
  id bigint generated always as identity primary key,
  gym_id uuid not null references public.gyms (id) on delete cascade,
  at timestamptz not null default now()
);
create index kiosk_failures_gym_idx on public.kiosk_failures (gym_id, at);
alter table public.kiosk_failures enable row level security;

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
  select id into v_gym from public.gyms where kiosk_token = p_token and suspended_at is null;
  if v_gym is null or length(v_code) < 4 then
    return;
  end if;

  if (select count(*) from public.kiosk_failures f where f.gym_id = v_gym and f.at > now() - interval '5 minutes') >= 15 then
    raise exception 'demasiados intentos' using errcode = 'P0001', hint = 'rate_limited';
  end if;

  select * into v_member from public.members m
  where m.gym_id = v_gym and m.archived_at is null
    and (m.dni = v_code or upper(m.access_code) = v_code)
  limit 1;
  if not found then
    insert into public.kiosk_failures (gym_id) values (v_gym);
    delete from public.kiosk_failures f where f.gym_id = v_gym and f.at < now() - interval '1 day';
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
