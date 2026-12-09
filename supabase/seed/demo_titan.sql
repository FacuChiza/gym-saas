-- Gimnasio ficticio para demos. Todos los datos son inventados.
-- Uso: reemplazar __OWNER_EMAIL__ por el email del dueño y correr una sola vez. Borrar: delete from public.gyms where slug = 'titan-demo';
do $$
declare
  v_owner uuid := (select id from auth.users where email = '__OWNER_EMAIL__');
  v_gym uuid;
  v_plans uuid[];
  v_prices int[] := array[35000, 28000, 22000, 30000];
  v_first text[] := array['Juan','Sofía','Mateo','Valentina','Lucas','Camila','Martín','Lucía','Santiago','Martina','Tomás','Julieta','Benjamín','Agustina','Nicolás','Florencia','Joaquín','Micaela','Facundo','Rocío','Franco','Carolina','Ignacio','Paula','Lautaro','Milagros','Gonzalo','Antonella','Ezequiel','Brenda'];
  v_last text[] := array['González','Rodríguez','Gómez','Fernández','López','Díaz','Martínez','Pérez','García','Sánchez','Romero','Sosa','Álvarez','Torres','Ruiz','Ramírez','Flores','Acosta','Benítez','Medina','Herrera','Suárez','Aguirre','Giménez','Gutiérrez','Pereyra','Rojas','Molina','Castro','Ortiz'];
  v_trainers text[] := array['Diego Funes','Carla Ibáñez','Pablo Ledesma'];
  v_uid uuid;
  v_member uuid;
  i int;
  j int;
  v_plan_idx int;
  v_join date;
  v_months int;
  v_skip int;
  v_start date;
  v_paid date;
  v_method public.payment_method;
  v_n int := 0;
begin
  if v_owner is null then raise exception 'owner not found'; end if;
  perform setseed(0.42);

  insert into public.gyms (slug, name, brand_color, whatsapp_phone)
  values ('titan-demo', 'Titán Fitness', '#f97316', '5493515550000')
  returning id into v_gym;
  insert into public.gym_memberships (gym_id, user_id, role) values (v_gym, v_owner, 'owner');

  for i in 1..array_length(v_trainers, 1) loop
    v_uid := gen_random_uuid();
    insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data, raw_app_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change, email_change_token_new)
    values (v_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
            'entrenador' || i || '.titan@example.com', now(),
            jsonb_build_object('full_name', v_trainers[i]), '{"provider":"email","providers":["email"]}', now(), now(), '', '', '', '');
    insert into public.gym_memberships (gym_id, user_id, role) values (v_gym, v_uid, 'trainer');
  end loop;

  with ins as (
    insert into public.plans (gym_id, name, price) values
      (v_gym, 'Pase libre', v_prices[1]),
      (v_gym, '3 veces por semana', v_prices[2]),
      (v_gym, '2 veces por semana', v_prices[3]),
      (v_gym, 'Funcional', v_prices[4])
    returning id, price
  ) select array_agg(id order by price desc) into v_plans from ins;
  -- v_plans queda ordenado por precio: 35000, 30000, 28000, 22000
  v_prices := array[35000, 30000, 28000, 22000];

  for i in 1..72 loop
    v_plan_idx := 1 + floor(random() * 4)::int;
    v_join := current_date - (20 + floor(random() * 220))::int;
    insert into public.members (gym_id, full_name, dni, phone, plan_id, joined_at, birth_date)
    values (
      v_gym,
      v_first[1 + floor(random() * 30)::int] || ' ' || v_last[1 + floor(random() * 30)::int],
      (20000000 + floor(random() * 25000000))::int::text,
      '54935155' || lpad((1000 + i)::text, 5, '0'),
      v_plans[v_plan_idx],
      v_join,
      current_date - (6570 + floor(random() * 12000))::int
    ) returning id into v_member;

    -- Cuántos meses pagó: la mayoría al día, algunos dejaron.
    v_months := greatest(1, floor((current_date - v_join) / 30.0)::int + 1);
    v_skip := case when random() < 0.18 then 1 + floor(random() * 3)::int else 0 end;
    v_start := v_join;
    for j in 1..greatest(1, v_months - v_skip) loop
      v_paid := v_start + floor(random() * 4)::int;
      exit when v_paid > current_date;
      v_n := v_n + 1;
      v_method := (array['cash','transfer','transfer','mercadopago','mercadopago']::public.payment_method[])[1 + floor(random() * 5)::int];
      insert into public.payments (gym_id, member_id, plan_id, plan_name, amount, method, paid_at, period_start, period_end, receipt_number, created_by)
      select v_gym, v_member, p.id, p.name, p.price, v_method, v_paid, v_start, v_start + 29, -v_n, v_owner
      from public.plans p where p.id = v_plans[v_plan_idx];
      v_start := v_start + 30;
    end loop;
  end loop;

  -- Algunos socios nuevos sin pagos todavía.
  insert into public.members (gym_id, full_name, dni, phone, plan_id, joined_at)
  values (v_gym, 'Abril Quiroga', '44123987', '5493515599001', v_plans[3], current_date - 2),
         (v_gym, 'Bruno Vera', '43876512', '5493515599002', v_plans[4], current_date - 1);

  -- Números de recibo correlativos por fecha (se insertaron negativos para no chocar).
  update public.payments p set receipt_number = r.n
  from (select id, row_number() over (order by paid_at, created_at, id) as n from public.payments where gym_id = v_gym) r
  where p.id = r.id;
end $$;
