-- Rutinas de ejemplo para Titán Fitness. Correr después de demo_titan.sql.
with g as (select id from public.gyms where slug = 'titan-demo'),
r as (
  insert into public.routines (gym_id, name, goal, notes)
  select g.id, v.name, v.goal, v.notes from g, (values
    ('Fuerza 3 días', 'Hipertrofia, nivel intermedio', 'Entrar en calor 10 minutos en bici o cinta antes de empezar.'),
    ('Inicial 2 días', 'Para socios nuevos', 'Priorizá la técnica antes que el peso.')
  ) v(name, goal, notes)
  returning id, gym_id, name
),
items(routine, day, pos, slug, sets, reps, load, rest, notes) as (values
  ('Fuerza 3 días',1,0,'barbell-squat','4','8-10','60 kg','2 min','Bajar controlado'),
  ('Fuerza 3 días',1,1,'leg-press','3','12','','90s',null),
  ('Fuerza 3 días',1,2,'romanian-deadlift','3','10','40 kg','90s',null),
  ('Fuerza 3 días',1,3,'leg-extensions','3','15','','60s',null),
  ('Fuerza 3 días',1,4,'standing-calf-raises','4','15','','45s',null),
  ('Fuerza 3 días',2,0,'barbell-bench-press-medium-grip','4','8-10','50 kg','2 min',null),
  ('Fuerza 3 días',2,1,'incline-dumbbell-press','3','10-12','16 kg','90s',null),
  ('Fuerza 3 días',2,2,'side-lateral-raise','3','15','6 kg','60s',null),
  ('Fuerza 3 días',2,3,'triceps-pushdown-rope-attachment','3','12','','60s',null),
  ('Fuerza 3 días',2,4,'plank','3','40s','','30s',null),
  ('Fuerza 3 días',3,0,'wide-grip-lat-pulldown','4','10','','90s',null),
  ('Fuerza 3 días',3,1,'seated-cable-rows','3','12','','90s','Juntar omóplatos'),
  ('Fuerza 3 días',3,2,'one-arm-dumbbell-row','3','10','18 kg','60s',null),
  ('Fuerza 3 días',3,3,'hammer-curls','3','12','10 kg','60s',null),
  ('Fuerza 3 días',3,4,'face-pull','3','15','','45s',null),
  ('Inicial 2 días',1,0,'goblet-squat','3','12','12 kg','60s',null),
  ('Inicial 2 días',1,1,'machine-bench-press','3','12','','60s',null),
  ('Inicial 2 días',1,2,'close-grip-front-lat-pulldown','3','12','','60s',null),
  ('Inicial 2 días',1,3,'crunches','3','15','','45s',null),
  ('Inicial 2 días',2,0,'leg-press','3','12','','60s',null),
  ('Inicial 2 días',2,1,'machine-shoulder-military-press','3','12','','60s',null),
  ('Inicial 2 días',2,2,'seated-cable-rows','3','12','','60s',null),
  ('Inicial 2 días',2,3,'bicycling-stationary','1','15 min','','',null)
),
ins as (
  insert into public.routine_items (routine_id, gym_id, day, position, exercise_id, exercise_name, sets, reps, load, rest, notes)
  select r.id, r.gym_id, i.day, i.pos, e.id, e.name, i.sets, i.reps, nullif(i.load,''), nullif(i.rest,''), i.notes
  from items i join r on r.name = i.routine
  join public.exercises e on e.slug = i.slug and e.gym_id is null
  returning 1
)
insert into public.routine_assignments (gym_id, routine_id, member_id)
select m.gym_id, (select id from r where name = case when m.rn % 3 = 0 then 'Inicial 2 días' else 'Fuerza 3 días' end), m.id
from (select id, gym_id, row_number() over (order by full_name) rn from public.members where gym_id = (select id from g) and archived_at is null) m
where m.rn <= 40
returning (select count(*) from ins);
