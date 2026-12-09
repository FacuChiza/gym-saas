-- Asistencias: cada ingreso al gimnasio, registrado al escanear el carnet o desde recepción.
create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null,
  member_id uuid not null,
  checked_at timestamptz not null default now(),
  status text not null check (status in ('active', 'expiring', 'expired', 'never_paid', 'archived')),
  checked_by uuid references auth.users (id) on delete set null,
  foreign key (member_id, gym_id) references public.members (id, gym_id) on delete cascade
);
create index checkins_gym_time_idx on public.checkins (gym_id, checked_at desc);
create index checkins_member_idx on public.checkins (member_id, checked_at desc);

alter table public.checkins enable row level security;

create policy "checkins: staff lee" on public.checkins
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "checkins: staff registra" on public.checkins
  for insert to authenticated
  with check (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "checkins: dueño borra" on public.checkins
  for delete to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));
create policy "checkins: socio ve los suyos" on public.checkins
  for select to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));

-- Ingresos agregados por día de semana y hora (hora Argentina), para el panel.
create or replace function public.checkins_heatmap(p_gym_id uuid, p_from timestamptz)
returns table (dow int, hour int, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select extract(isodow from c.checked_at at time zone 'America/Argentina/Buenos_Aires')::int,
         extract(hour from c.checked_at at time zone 'America/Argentina/Buenos_Aires')::int,
         count(*)
  from public.checkins c
  where c.gym_id = p_gym_id and c.checked_at >= p_from
  group by 1, 2;
$$;
revoke execute on function public.checkins_heatmap(uuid, timestamptz) from public, anon;
grant execute on function public.checkins_heatmap(uuid, timestamptz) to authenticated;

-- Último ingreso de cada socio (para detectar a quién perder).
create or replace view public.member_last_checkin
with (security_invoker = true) as
  select member_id, gym_id, max(checked_at) as last_checkin, count(*) filter (where checked_at >= now() - interval '30 days') as visits_30d
  from public.checkins
  group by member_id, gym_id;
