-- Base multi-gimnasio: gimnasios, perfiles, membresías con rol, branding.

create type public.gym_role as enum ('owner', 'trainer', 'member');

create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$'),
  name text not null check (char_length(name) between 2 and 80),
  logo_url text,
  brand_color text not null default '#e11d48' check (brand_color ~ '^#[0-9a-fA-F]{6}$'),
  whatsapp_phone text check (whatsapp_phone is null or whatsapp_phone ~ '^[0-9]{8,15}$'),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

create table public.gym_memberships (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.gym_role not null,
  created_at timestamptz not null default now(),
  unique (gym_id, user_id)
);

create index gym_memberships_user_idx on public.gym_memberships (user_id);

-- Helpers. security definer para que las policies no se llamen a sí mismas.
create function public.has_gym_role(p_gym_id uuid, p_roles public.gym_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.gym_memberships m
    where m.gym_id = p_gym_id
      and m.user_id = (select auth.uid())
      and m.role = any (p_roles)
  );
$$;

create function public.is_gym_user(p_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_gym_role(p_gym_id, array['owner', 'trainer', 'member']::public.gym_role[]);
$$;

-- Perfil automático al registrarse.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Alta de gimnasio: crea el gym y deja al usuario como dueño, en una transacción.
create function public.create_gym(p_name text, p_slug text)
returns public.gyms
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_gym public.gyms;
begin
  if (select auth.uid()) is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  insert into public.gyms (name, slug) values (p_name, lower(p_slug)) returning * into v_gym;
  insert into public.gym_memberships (gym_id, user_id, role)
  values (v_gym.id, (select auth.uid()), 'owner');
  return v_gym;
end;
$$;

-- Branding público para la pantalla de login de cada gym (sin exponer la tabla).
create function public.gym_branding(p_slug text)
returns table (id uuid, slug text, name text, logo_url text, brand_color text)
language sql
stable
security definer
set search_path = ''
as $$
  select g.id, g.slug, g.name, g.logo_url, g.brand_color
  from public.gyms g
  where g.slug = lower(p_slug);
$$;

revoke execute on function public.create_gym(text, text) from public, anon;
grant execute on function public.create_gym(text, text) to authenticated;
revoke execute on function public.has_gym_role(uuid, public.gym_role[]) from public, anon;
grant execute on function public.has_gym_role(uuid, public.gym_role[]) to authenticated;
revoke execute on function public.is_gym_user(uuid) from public, anon;
grant execute on function public.is_gym_user(uuid) to authenticated;
grant execute on function public.gym_branding(text) to anon, authenticated;

-- RLS
alter table public.gyms enable row level security;
alter table public.profiles enable row level security;
alter table public.gym_memberships enable row level security;

create policy "gyms: miembros leen" on public.gyms
  for select to authenticated using (public.is_gym_user(id));
create policy "gyms: dueño edita" on public.gyms
  for update to authenticated
  using (public.has_gym_role(id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(id, array['owner']::public.gym_role[]));

create policy "memberships: ver las propias" on public.gym_memberships
  for select to authenticated using (user_id = (select auth.uid()));
create policy "memberships: staff ve las del gym" on public.gym_memberships
  for select to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "memberships: dueño gestiona" on public.gym_memberships
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner']::public.gym_role[]));

create policy "profiles: ver el propio" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: staff ve los de su gym" on public.profiles
  for select to authenticated
  using (exists (
    select 1 from public.gym_memberships m
    where m.user_id = profiles.id
      and public.has_gym_role(m.gym_id, array['owner', 'trainer']::public.gym_role[])
  ));
create policy "profiles: editar el propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Storage: logos públicos, cada dueño escribe solo en la carpeta de su gym.
insert into storage.buckets (id, name, public) values ('gym-assets', 'gym-assets', true)
on conflict (id) do nothing;

create policy "gym-assets: dueño lista" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'gym-assets'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner']::public.gym_role[])
  );
create policy "gym-assets: dueño sube" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'gym-assets'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner']::public.gym_role[])
  );
create policy "gym-assets: dueño reemplaza" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'gym-assets'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner']::public.gym_role[])
  );
create policy "gym-assets: dueño borra" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'gym-assets'
    and public.has_gym_role(((storage.foldername(name))[1])::uuid, array['owner']::public.gym_role[])
  );
