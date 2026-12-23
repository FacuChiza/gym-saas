-- Tests de base de datos: permisos (RLS), cobros, saldo, clases, cargas, kiosco y admin.
-- Corre contra un Postgres vacío con supabase/tests/_stub.sql y todas las migraciones aplicadas.
-- Ver scripts/test-db.sh.

\set ON_ERROR_STOP 1
set client_min_messages = warning;
\o /dev/null

create schema tests;
create table tests.results (name text, ok boolean);
grant usage on schema tests to anon, authenticated;
grant insert, select on tests.results to anon, authenticated;

create function tests.ok(p_name text, p_ok boolean) returns void language sql as $$
  insert into tests.results values (p_name, coalesce(p_ok, false));
$$;
create function tests.throws(p_sql text) returns boolean language plpgsql as $$
begin
  execute p_sql;
  return false;
exception when others then
  return true;
end;
$$;
create function tests.affected(p_sql text) returns bigint language plpgsql as $$
declare v_n bigint;
begin
  execute p_sql;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
create function tests.as_user(p_id uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(p_id::text, ''), false);
end;
$$;
grant execute on all functions in schema tests to anon, authenticated;

-- Usuarios: a1 dueño A, a2 profe A, a3 recepción A, a4 socio A (con app), a5 socio A, b1 dueño B, z9 admin plataforma.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@x'), ('00000000-0000-0000-0000-0000000000a2', 'a2@x'),
  ('00000000-0000-0000-0000-0000000000a3', 'a3@x'), ('00000000-0000-0000-0000-0000000000a4', 'a4@x'),
  ('00000000-0000-0000-0000-0000000000a5', 'a5@x'), ('00000000-0000-0000-0000-0000000000b1', 'b1@x'),
  ('00000000-0000-0000-0000-0000000000f9', 'z9@x');

insert into gyms (id, slug, name) values
  ('00000000-0000-0000-0000-00000000aaaa', 'gym-a', 'Gym A'),
  ('00000000-0000-0000-0000-00000000bbbb', 'gym-b', 'Gym B');
insert into gym_memberships (gym_id, user_id, role) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a1', 'owner'),
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a2', 'trainer'),
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a3', 'reception'),
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a4', 'member'),
  ('00000000-0000-0000-0000-00000000bbbb', '00000000-0000-0000-0000-0000000000b1', 'owner');
insert into platform_admins (user_id) values ('00000000-0000-0000-0000-0000000000f9');

insert into plans (id, gym_id, name, price, duration_days) values
  ('00000000-0000-0000-0000-0000000001a1', '00000000-0000-0000-0000-00000000aaaa', 'Libre', 30000, 30),
  ('00000000-0000-0000-0000-0000000001b1', '00000000-0000-0000-0000-00000000bbbb', 'Libre B', 20000, 30);
insert into members (id, gym_id, user_id, full_name, dni) values
  ('00000000-0000-0000-0000-0000000002a4', '00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000a4', 'Ana Socia', '30111222'),
  ('00000000-0000-0000-0000-0000000002a5', '00000000-0000-0000-0000-00000000aaaa', null, 'Beto Socio', '30111333'),
  ('00000000-0000-0000-0000-0000000002b1', '00000000-0000-0000-0000-00000000bbbb', null, 'Carla B', '30111444');

insert into gym_classes (id, gym_id, name, weekday, start_time, capacity) values
  ('00000000-0000-0000-0000-0000000003a1', '00000000-0000-0000-0000-00000000aaaa', 'Funcional', 1, '19:00', 1);

set role authenticated;

-- Cobros ------------------------------------------------------------------
select tests.as_user('00000000-0000-0000-0000-0000000000a1');
select tests.ok('dueño cobra y el período arranca hoy',
  (select period_start = current_date and period_end = current_date + 29 and receipt_number = 1
   from register_payment('00000000-0000-0000-0000-0000000002a4', '00000000-0000-0000-0000-0000000001a1', 30000, 'cash')));
select tests.ok('segundo pago se encadena al anterior',
  (select period_start = current_date + 30 and receipt_number = 2
   from register_payment('00000000-0000-0000-0000-0000000002a4', '00000000-0000-0000-0000-0000000001a1', 30000, 'transfer')));
select tests.ok('dueño no cobra con un plan de otro gym', tests.throws(
  $$select register_payment('00000000-0000-0000-0000-0000000002a5', '00000000-0000-0000-0000-0000000001b1', 1, 'cash')$$));
select tests.ok('dueño A no ve socios de B', (select count(*) = 0 from members where gym_id = '00000000-0000-0000-0000-00000000bbbb'));
select tests.ok('socia con cuota activa', (select status = 'active' from member_status where member_id = '00000000-0000-0000-0000-0000000002a4'));

select tests.as_user('00000000-0000-0000-0000-0000000000a3');
select tests.ok('recepción cobra', (select receipt_number = 3
  from register_payment('00000000-0000-0000-0000-0000000002a5', '00000000-0000-0000-0000-0000000001a1', 30000, 'cash')));
select tests.ok('recepción ve socios', (select count(*) = 2 from members));
select tests.ok('recepción no borra socios', tests.affected('delete from members') = 0);
select tests.ok('recepción registra ingreso', not tests.throws(
  $$insert into checkins (gym_id, member_id, status) values ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a5', 'active')$$));
select tests.ok('recepción no ve gastos', (select count(*) = 0 from expenses));

select tests.as_user('00000000-0000-0000-0000-0000000000a2');
select tests.ok('entrenador no cobra', tests.throws(
  $$select register_payment('00000000-0000-0000-0000-0000000002a5', '00000000-0000-0000-0000-0000000001a1', 1, 'cash')$$));
select tests.ok('entrenador no ve pagos', (select count(*) = 0 from payments));

select tests.as_user('00000000-0000-0000-0000-0000000000a4');
select tests.ok('socia ve solo sus pagos', (select count(*) = 2 from payments));
select tests.ok('socia se ve solo a sí misma', (select count(*) = 1 from members));
select tests.ok('socia no cobra', tests.throws(
  $$select register_payment('00000000-0000-0000-0000-0000000002a4', '00000000-0000-0000-0000-0000000001a1', 1, 'cash')$$));

-- Estado de cuenta -----------------------------------------------------------
select tests.as_user('00000000-0000-0000-0000-0000000000a1');
insert into account_entries (gym_id, member_id, kind, amount, concept) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'charge', 10000, 'Matrícula'),
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'discount', 2000, 'Bonificación');
select tests.ok('pago a cuenta exige medio de pago', tests.throws(
  $$insert into account_entries (gym_id, member_id, kind, amount, concept) values ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'payment', 1000, 'Pago')$$));
select tests.as_user('00000000-0000-0000-0000-0000000000a3');
insert into account_entries (gym_id, member_id, kind, amount, concept, method) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'payment', 3000, 'Pago parcial', 'cash');
select tests.ok('recepción no borra movimientos', tests.affected('delete from account_entries') = 0);
select tests.as_user('00000000-0000-0000-0000-0000000000a4');
select tests.ok('saldo = cargos - descuentos - pagos', (select balance = 5000 from member_balance));
select tests.ok('socia no se carga movimientos', tests.throws(
  $$insert into account_entries (gym_id, member_id, kind, amount, concept) values ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'discount', 99999, 'Hack')$$));
select tests.as_user('00000000-0000-0000-0000-0000000000b1');
select tests.ok('otro gym no ve saldos', (select count(*) = 0 from member_balance));
select tests.ok('otro gym no carga en socios ajenos', tests.throws(
  $$insert into account_entries (gym_id, member_id, kind, amount, concept) values ('00000000-0000-0000-0000-00000000bbbb', '00000000-0000-0000-0000-0000000002a4', 'charge', 1, 'Hack')$$));

-- Clases ------------------------------------------------------------------
select tests.as_user('00000000-0000-0000-0000-0000000000a4');
select tests.ok('socia reserva su lugar', not tests.throws(format(
  $$select book_class('00000000-0000-0000-0000-0000000003a1', %L)$$,
  current_date + (8 - extract(isodow from current_date)::int))));
select tests.ok('reservar dos veces no duplica', not tests.throws(format(
  $$select book_class('00000000-0000-0000-0000-0000000003a1', %L)$$,
  current_date + (8 - extract(isodow from current_date)::int))));
select tests.ok('socia no reserva un día que no es de la clase', tests.throws(format(
  $$select book_class('00000000-0000-0000-0000-0000000003a1', %L)$$,
  current_date + (8 - extract(isodow from current_date)::int) + 1)));
select tests.ok('socia ve la ocupación', (select sum(booked) = 1 from class_occupancy('00000000-0000-0000-0000-00000000aaaa', current_date, current_date + 14)));
select tests.as_user('00000000-0000-0000-0000-0000000000a3');
select tests.ok('clase llena rechaza al siguiente', tests.throws(format(
  $$select book_class('00000000-0000-0000-0000-0000000003a1', %L, '00000000-0000-0000-0000-0000000002a5')$$,
  current_date + (8 - extract(isodow from current_date)::int))));
select tests.as_user('00000000-0000-0000-0000-0000000000b1');
select tests.ok('otro gym no ve la ocupación', (select count(*) = 0 from class_occupancy('00000000-0000-0000-0000-00000000aaaa', current_date, current_date + 14)));
select tests.ok('otro gym no reserva en clases ajenas', tests.throws(format(
  $$select book_class('00000000-0000-0000-0000-0000000003a1', %L, '00000000-0000-0000-0000-0000000002b1')$$,
  current_date + (8 - extract(isodow from current_date)::int))));

-- Registro de cargas ---------------------------------------------------------
select tests.as_user('00000000-0000-0000-0000-0000000000a4');
insert into workout_logs (gym_id, member_id, exercise_name, weight, reps) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a4', 'Sentadilla', 60, 10);
select tests.ok('socia no carga en nombre de otro', tests.throws(
  $$insert into workout_logs (gym_id, member_id, exercise_name) values ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000002a5', 'Press')$$));
select tests.as_user('00000000-0000-0000-0000-0000000000a2');
select tests.ok('entrenador ve las cargas de su gym', (select count(*) = 1 from workout_logs));
select tests.as_user('00000000-0000-0000-0000-0000000000a3');
select tests.ok('recepción no ve cargas', (select count(*) = 0 from workout_logs));

-- Admin de plataforma --------------------------------------------------------
select tests.as_user('00000000-0000-0000-0000-0000000000a1');
select tests.ok('dueño no es admin de plataforma', tests.throws($$select * from admin_gyms()$$));
select tests.ok('dueño no suspende gyms', tests.throws(
  $$select admin_set_gym_suspended('00000000-0000-0000-0000-00000000bbbb', true)$$));
select tests.as_user('00000000-0000-0000-0000-0000000000f9');
select tests.ok('admin ve todos los gyms', (select count(*) = 2 from admin_gyms()));
select tests.ok('admin ve socios activos', (select active_members = 2 from admin_gyms() where slug = 'gym-a'));
select admin_set_gym_suspended('00000000-0000-0000-0000-00000000aaaa', true);

-- Kiosco ------------------------------------------------------------------
reset role;
update gyms set suspended_at = null where slug = 'gym-a';
select kiosk_token as tok_a from gyms where slug = 'gym-a' \gset
select kiosk_token as tok_b from gyms where slug = 'gym-b' \gset
set role anon;
select tests.ok('kiosco registra por DNI', (select count(*) = 1 from kiosk_check_in(:'tok_a'::uuid, '30.111.222')));
select tests.ok('kiosco no encuentra socios de otro gym', (select count(*) = 0 from kiosk_check_in(:'tok_a'::uuid, '30111444')));
select count(*) from generate_series(1, 14) i, lateral kiosk_check_in(:'tok_a'::uuid, '9999' || i) k;
select tests.ok('kiosco frena tras 15 fallos', tests.throws(format(
  'select * from kiosk_check_in(%L::uuid, %L)', :'tok_a', '30111222')));
select tests.ok('anon no lee fallos del kiosco', (select count(*) = 0 from kiosk_failures));
reset role;
update gyms set suspended_at = now() where slug = 'gym-b';
delete from kiosk_failures;
set role anon;
select tests.ok('kiosco de gym suspendido no registra', (select count(*) = 0 from kiosk_check_in(:'tok_b'::uuid, '30111444')));

-- Resultado -----------------------------------------------------------------
reset role;
\o
\pset footer off
select case when ok then 'ok  ' else 'FAIL' end as " ", name as test from tests.results;
do $$
declare v_fail int;
begin
  select count(*) into v_fail from tests.results where not ok;
  if v_fail > 0 then
    raise exception '% test(s) fallaron', v_fail;
  end if;
end;
$$;
