-- Biblioteca de ejercicios y rutinas.
-- Ejercicios: catálogo global (gym_id null, de free-exercise-db, dominio público)
-- más ejercicios propios de cada gimnasio.

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid references public.gyms (id) on delete cascade,
  slug text not null,
  name text not null check (length(name) between 2 and 120),
  muscle_group text not null,
  equipment text,
  level text,
  instructions text,
  images text[] not null default '{}',
  video_url text,
  created_at timestamptz not null default now()
);
create unique index exercises_slug_idx
  on public.exercises (coalesce(gym_id, '00000000-0000-0000-0000-000000000000'::uuid), slug);
create index exercises_gym_idx on public.exercises (gym_id);

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  name text not null check (length(name) between 2 and 120),
  goal text,
  notes text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (id, gym_id)
);
create index routines_gym_idx on public.routines (gym_id);

create table public.routine_items (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null,
  gym_id uuid not null,
  day smallint not null check (day between 1 and 7),
  position smallint not null default 0,
  exercise_id uuid references public.exercises (id) on delete set null,
  exercise_name text not null check (length(exercise_name) between 1 and 120),
  sets text,
  reps text,
  load text,
  rest text,
  notes text,
  foreign key (routine_id, gym_id) references public.routines (id, gym_id) on delete cascade
);
create index routine_items_routine_idx on public.routine_items (routine_id, day, position);

-- Necesario para la FK compuesta de asignaciones.
alter table public.members add constraint members_id_gym_key unique (id, gym_id);

create table public.routine_assignments (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null,
  routine_id uuid not null,
  member_id uuid not null,
  assigned_by uuid references auth.users (id) on delete set null,
  assigned_at timestamptz not null default now(),
  unique (member_id),
  foreign key (routine_id, gym_id) references public.routines (id, gym_id) on delete cascade,
  foreign key (member_id, gym_id) references public.members (id, gym_id) on delete cascade
);
create index routine_assignments_routine_idx on public.routine_assignments (routine_id);

alter table public.exercises enable row level security;
alter table public.routines enable row level security;
alter table public.routine_items enable row level security;
alter table public.routine_assignments enable row level security;

create policy "exercises: catálogo global" on public.exercises
  for select to authenticated using (gym_id is null);
create policy "exercises: gym lee los propios" on public.exercises
  for select to authenticated using (gym_id is not null and public.is_gym_user(gym_id));
create policy "exercises: staff gestiona los propios" on public.exercises
  for all to authenticated
  using (gym_id is not null and public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]))
  with check (gym_id is not null and public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));

create policy "routines: staff gestiona" on public.routines
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "routines: socio ve la asignada" on public.routines
  for select to authenticated
  using (exists (
    select 1 from public.routine_assignments a
    join public.members m on m.id = a.member_id
    where a.routine_id = routines.id and m.user_id = (select auth.uid())
  ));

create policy "routine_items: staff gestiona" on public.routine_items
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "routine_items: socio ve los de su rutina" on public.routine_items
  for select to authenticated
  using (exists (
    select 1 from public.routine_assignments a
    join public.members m on m.id = a.member_id
    where a.routine_id = routine_items.routine_id and m.user_id = (select auth.uid())
  ));

create policy "routine_assignments: staff gestiona" on public.routine_assignments
  for all to authenticated
  using (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]))
  with check (public.has_gym_role(gym_id, array['owner', 'trainer']::public.gym_role[]));
create policy "routine_assignments: socio ve la suya" on public.routine_assignments
  for select to authenticated
  using (exists (select 1 from public.members m where m.id = member_id and m.user_id = (select auth.uid())));

-- Catálogo global inicial (free-exercise-db, dominio público). Imágenes en /public/ejercicios.
insert into public.exercises (slug,name,muscle_group,equipment,level,instructions,images)
select s,n,g,e,case l when 'P' then 'Principiante' when 'I' then 'Intermedio' else 'Avanzado' end,c,
 coalesce((select array_agg('/ejercicios/'||s||'-'||k||'.webp' order by k) from generate_series(0,i-1) k),'{}')
from (values
('barbell-bench-press-medium-grip','Press de banca con barra','Pecho','Barra','P','Acostado en el banco, bajá la barra al pecho controlando y empujá hasta extender los brazos.',2),
('barbell-incline-bench-press-medium-grip','Press inclinado con barra','Pecho','Barra','P','En banco inclinado, bajá la barra a la parte alta del pecho y empujá hacia arriba.',2),
('decline-barbell-bench-press','Press declinado con barra','Pecho','Barra','P','En banco declinado, bajá la barra a la parte baja del pecho y empujá sin despegar la espalda.',2),
('dumbbell-bench-press','Press de banca con mancuernas','Pecho','Mancuernas','P','Acostado, bajá las mancuernas a los costados del pecho y empujá juntándolas arriba.',2),
('incline-dumbbell-press','Press inclinado con mancuernas','Pecho','Mancuernas','P','En banco inclinado, empujá las mancuernas hacia arriba y bajalas despacio hasta el pecho.',2),
('dumbbell-flyes','Aperturas con mancuernas','Pecho','Mancuernas','P','Con los codos apenas flexionados, abrí los brazos en arco hasta sentir el estiramiento y cerrá arriba.',2),
('incline-dumbbell-flyes','Aperturas inclinadas con mancuernas','Pecho','Mancuernas','P','En banco inclinado, abrí los brazos en arco y volvé a juntarlos sobre el pecho.',2),
('cable-crossover','Cruce de poleas','Pecho','Polea','P','Con una polea en cada mano, llevá los brazos hacia adelante y abajo hasta cruzarlos frente al cuerpo.',2),
('butterfly','Peck deck (mariposa)','Pecho','Máquina','P','Sentado en la máquina, juntá los brazos al frente apretando el pecho y volvé despacio.',2),
('machine-bench-press','Press de pecho en máquina','Pecho','Máquina','P','Sentado con la espalda apoyada, empujá las manijas al frente y volvé sin soltar el peso.',2),
('pushups','Flexiones de brazos','Pecho','Peso corporal','P','Con el cuerpo recto de cabeza a talones, bajá el pecho al piso y empujá hasta extender los brazos.',2),
('incline-push-up','Flexiones inclinadas','Pecho','Peso corporal','P','Con las manos en un banco, bajá el pecho hacia él manteniendo el cuerpo recto. Más fácil que la flexión común.',2),
('push-ups-with-feet-elevated','Flexiones con pies elevados','Pecho','Peso corporal','P','Con los pies sobre un banco, hacé flexiones manteniendo el abdomen firme.',2),
('straight-arm-dumbbell-pullover','Pullover con mancuerna','Pecho','Mancuernas','I','Acostado, llevá la mancuerna por detrás de la cabeza con brazos casi rectos y volvé sobre el pecho.',2),
('smith-machine-bench-press','Press de banca en Smith','Pecho','Máquina','P','En la máquina Smith, bajá la barra al pecho y empujá con control.',2),
('wide-grip-lat-pulldown','Jalón al pecho agarre ancho','Espalda','Polea','P','Sentado, tirá la barra hacia el pecho llevando los codos abajo y atrás. Subí despacio.',2),
('close-grip-front-lat-pulldown','Jalón al pecho agarre cerrado','Espalda','Polea','P','Con agarre cerrado, tirá la barra hacia el pecho sin balancear el torso.',2),
('v-bar-pulldown','Jalón con triángulo','Espalda','Polea','I','Con el triángulo, tirá hacia la parte alta del pecho apretando la espalda.',2),
('pullups','Dominadas','Espalda','Peso corporal','P','Colgado de la barra, subí hasta pasar el mentón y bajá completo con control.',2),
('chin-up','Dominadas supinas','Espalda','Peso corporal','P','Con las palmas hacia vos, subí hasta pasar el mentón por encima de la barra.',2),
('seated-cable-rows','Remo sentado en polea','Espalda','Polea','P','Con la espalda recta, llevá el agarre al abdomen juntando los omóplatos.',2),
('bent-over-barbell-row','Remo con barra','Espalda','Barra','P','Inclinado con la espalda recta, llevá la barra al abdomen y bajala controlando.',2),
('one-arm-dumbbell-row','Remo con mancuerna a una mano','Espalda','Mancuernas','P','Apoyado en un banco, llevá la mancuerna a la cadera con el codo pegado al cuerpo.',2),
('t-bar-row-with-handle','Remo en barra T','Espalda','Barra','P','Inclinado sobre la barra T, tirá hacia el pecho y bajá sin redondear la espalda.',2),
('inverted-row','Remo invertido','Espalda',null,'P','Colgado bajo una barra con el cuerpo recto, llevá el pecho hacia la barra.',2),
('straight-arm-pulldown','Pullover en polea','Espalda','Polea','P','De pie, con brazos casi rectos, bajá la barra hasta los muslos activando la espalda.',2),
('barbell-deadlift','Peso muerto','Espalda','Barra','I','Con la espalda neutra y la barra pegada a las piernas, levantate extendiendo cadera y rodillas.',2),
('hyperextensions-with-no-hyperextension-bench','Hiperextensiones','Espalda','Peso corporal','I','Desde la cadera, bajá el torso y subí hasta alinear la espalda con las piernas.',2),
('barbell-shoulder-press','Press militar con barra','Hombros','Barra','I','Empujá la barra desde los hombros hasta arriba de la cabeza sin arquear la espalda.',2),
('dumbbell-shoulder-press','Press de hombros con mancuernas','Hombros','Mancuernas','I','Sentado, empujá las mancuernas hacia arriba y bajalas hasta la altura de las orejas.',2),
('arnold-dumbbell-press','Press Arnold','Hombros','Mancuernas','I','Empezá con las palmas hacia vos y rotá las muñecas mientras empujás hacia arriba.',2),
('machine-shoulder-military-press','Press de hombros en máquina','Hombros','Máquina','P','Sentado en la máquina, empujá hacia arriba y bajá sin soltar el peso.',2),
('side-lateral-raise','Elevaciones laterales','Hombros','Mancuernas','P','Con los codos apenas flexionados, subí las mancuernas a los costados hasta la altura de los hombros.',2),
('front-dumbbell-raise','Elevaciones frontales','Hombros','Mancuernas','P','Subí la mancuerna al frente hasta la altura de los ojos y bajá despacio.',2),
('cable-seated-lateral-raise','Elevación lateral en polea','Hombros','Polea','P','Con la polea baja, subí el brazo al costado hasta la altura del hombro.',2),
('reverse-flyes','Pájaros con mancuernas','Hombros','Mancuernas','P','Inclinado hacia adelante, abrí los brazos a los costados apretando la parte de atrás del hombro.',2),
('reverse-machine-flyes','Vuelos posteriores en máquina','Hombros','Máquina','P','Mirando a la máquina, abrí los brazos hacia atrás y volvé despacio.',2),
('face-pull','Face pull','Hombros','Polea','I','Con la soga en polea alta, tirá hacia la cara separando las manos y abriendo los codos.',2),
('upright-barbell-row','Remo al mentón','Hombros','Barra','P','Subí la barra pegada al cuerpo hasta el pecho con los codos por encima de las manos.',2),
('barbell-shrug','Encogimientos con barra','Trapecio','Barra','P','Con la barra en las manos, subí los hombros hacia las orejas y bajá despacio.',2),
('dumbbell-shrug','Encogimientos con mancuernas','Trapecio','Mancuernas','P','Subí los hombros lo más alto posible, sostené un segundo y bajá.',2),
('barbell-curl','Curl de bíceps con barra','Bíceps','Barra','P','Con los codos pegados al cuerpo, subí la barra flexionando los brazos y bajá completo.',2),
('dumbbell-bicep-curl','Curl de bíceps con mancuernas','Bíceps','Mancuernas','P','Subí las mancuernas girando la palma hacia arriba, sin mover los codos.',2),
('dumbbell-alternate-bicep-curl','Curl alternado con mancuernas','Bíceps','Mancuernas','P','Alterná brazos subiendo una mancuerna por vez con control.',2),
('hammer-curls','Curl martillo','Bíceps','Mancuernas','P','Con las palmas enfrentadas, subí las mancuernas sin mover los codos.',2),
('ez-bar-curl','Curl con barra Z','Bíceps','Barra Z','P','Con la barra Z, flexioná los brazos manteniendo los codos fijos.',2),
('preacher-curl','Curl en banco Scott','Bíceps','Barra','P','Con los brazos apoyados en el banco, subí la barra y bajá hasta casi extender.',2),
('concentration-curls','Curl concentrado','Bíceps','Mancuernas','P','Sentado, con el codo apoyado en el muslo, subí la mancuerna concentrándote en el bíceps.',2),
('incline-dumbbell-curl','Curl inclinado con mancuernas','Bíceps','Mancuernas','P','Recostado en banco inclinado, subí las mancuernas con los brazos colgando atrás.',2),
('standing-biceps-cable-curl','Curl de bíceps en polea','Bíceps','Polea','P','Con la polea baja, flexioná los brazos manteniendo los codos pegados.',2),
('machine-bicep-curl','Curl de bíceps en máquina','Bíceps','Máquina','P','Sentado en la máquina, flexioná los brazos y volvé despacio.',2),
('triceps-pushdown','Extensión de tríceps en polea','Tríceps','Polea','P','Con los codos pegados al cuerpo, empujá la barra hacia abajo hasta extender los brazos.',2),
('triceps-pushdown-rope-attachment','Extensión de tríceps con soga','Tríceps','Polea','P','Empujá la soga hacia abajo y separá las puntas al final del movimiento.',2),
('triceps-overhead-extension-with-rope','Extensión de tríceps sobre la cabeza','Tríceps','Polea','P','De espaldas a la polea, extendé los brazos hacia adelante y arriba desde detrás de la cabeza.',2),
('ez-bar-skullcrusher','Press francés','Tríceps','Barra Z','P','Acostado, bajá la barra hacia la frente flexionando solo los codos y extendé.',2),
('close-grip-barbell-bench-press','Press de banca agarre cerrado','Tríceps','Barra','P','Con las manos al ancho de hombros, bajá la barra al pecho con los codos pegados.',2),
('bench-dips','Fondos en banco','Tríceps','Peso corporal','P','Con las manos en un banco detrás tuyo, bajá el cuerpo flexionando los codos y subí.',2),
('dips-triceps-version','Fondos en paralelas','Tríceps','Peso corporal','P','En paralelas con el torso recto, bajá flexionando los codos y empujá hasta arriba.',2),
('tricep-dumbbell-kickback','Patada de tríceps','Tríceps','Mancuernas','P','Inclinado, con el codo fijo a la altura del torso, extendé el brazo hacia atrás.',2),
('standing-dumbbell-triceps-extension','Extensión de tríceps con mancuerna','Tríceps','Mancuernas','P','Con una mancuerna detrás de la cabeza, extendé los brazos hacia arriba.',2),
('machine-triceps-extension','Extensión de tríceps en máquina','Tríceps','Máquina','P','Sentado en la máquina, extendé los brazos y volvé con control.',2),
('barbell-squat','Sentadilla con barra','Piernas','Barra','P','Con la barra en la espalda, bajá como para sentarte hasta muslos paralelos y subí.',2),
('barbell-full-squat','Sentadilla profunda','Piernas','Barra','I','Bajá lo más profundo que puedas con la espalda recta y subí empujando con los talones.',2),
('front-squat-clean-grip','Sentadilla frontal','Piernas','Barra','I','Con la barra sobre los hombros adelante, bajá manteniendo el torso erguido.',2),
('goblet-squat','Sentadilla goblet','Piernas','Kettlebell','P','Con una pesa sostenida al pecho, bajá en sentadilla con los codos entre las rodillas.',2),
('bodyweight-squat','Sentadilla libre','Piernas','Peso corporal','P','Sin peso, bajá como para sentarte con los brazos al frente y subí.',2),
('dumbbell-squat','Sentadilla con mancuernas','Piernas','Mancuernas','P','Con una mancuerna en cada mano, bajá en sentadilla y subí.',2),
('smith-machine-squat','Sentadilla en Smith','Piernas','Máquina','P','En la Smith, bajá en sentadilla con los pies un poco adelantados.',2),
('hack-squat','Sentadilla hack','Piernas','Máquina','P','En la máquina hack, bajá flexionando las rodillas y empujá hasta extender.',2),
('leg-press','Prensa de piernas','Piernas','Máquina','P','Empujá la plataforma hasta casi extender las rodillas y bajá hasta 90 grados.',2),
('leg-extensions','Sillón de cuádriceps','Piernas','Máquina','P','Sentado en la máquina, extendé las rodillas y bajá despacio.',2),
('barbell-lunge','Estocadas con barra','Piernas','Barra','I','Con la barra en la espalda, da un paso adelante y bajá hasta que ambas rodillas formen 90 grados.',2),
('dumbbell-lunges','Estocadas con mancuernas','Piernas','Mancuernas','P','Da un paso al frente, bajá la rodilla de atrás cerca del piso y volvé.',2),
('bodyweight-walking-lunge','Estocadas caminando','Piernas',null,'P','Avanzá alternando estocadas sin apoyar la rodilla de atrás.',2),
('split-squat-with-dumbbells','Sentadilla búlgara','Piernas','Mancuernas','P','Con el pie de atrás apoyado en un banco, bajá en estocada con la pierna de adelante.',2),
('dumbbell-step-ups','Subidas al cajón','Piernas','Mancuernas','I','Subí a un banco empujando con la pierna de adelante y bajá controlando.',2),
('lying-leg-curls','Camilla de isquios','Isquiotibiales','Máquina','P','Acostado boca abajo, flexioná las rodillas llevando los talones a los glúteos.',2),
('seated-leg-curl','Curl femoral sentado','Isquiotibiales','Máquina','P','Sentado en la máquina, flexioná las rodillas hacia abajo y volvé despacio.',2),
('romanian-deadlift','Peso muerto rumano','Isquiotibiales','Barra','I','Con las rodillas apenas flexionadas, bajá la barra pegada a las piernas llevando la cadera atrás.',2),
('stiff-legged-dumbbell-deadlift','Peso muerto con mancuernas','Isquiotibiales','Mancuernas','P','Bajá las mancuernas por delante de las piernas con la espalda recta y subí.',2),
('sumo-deadlift','Peso muerto sumo','Isquiotibiales','Barra','I','Con los pies muy abiertos y manos adentro, levantá la barra extendiendo cadera y rodillas.',2),
('one-arm-kettlebell-swings','Swing con kettlebell','Glúteos','Kettlebell','I','Con impulso de cadera, balanceá la pesa hasta la altura del pecho y dejala bajar entre las piernas.',2),
('barbell-hip-thrust','Hip thrust con barra','Glúteos','Barra','I','Con la espalda en un banco y la barra en la cadera, subí la cadera apretando los glúteos.',2),
('barbell-glute-bridge','Puente de glúteos con barra','Glúteos','Barra','I','Acostado con la barra en la cadera, elevá la pelvis y bajá despacio.',2),
('single-leg-glute-bridge','Puente de glúteos a una pierna','Glúteos','Peso corporal','P','Con un pie apoyado y la otra pierna arriba, elevá la cadera.',2),
('glute-kickback','Patada de glúteo','Glúteos','Peso corporal','P','En cuatro apoyos, llevá una pierna hacia atrás y arriba apretando el glúteo.',2),
('one-legged-cable-kickback','Patada de glúteo en polea','Glúteos','Polea','I','Con la tobillera en la polea baja, llevá la pierna hacia atrás sin arquear la espalda.',2),
('thigh-abductor','Abductores en máquina','Glúteos','Máquina','P','Sentado en la máquina, abrí las piernas hacia afuera y volvé despacio.',2),
('thigh-adductor','Aductores en máquina','Piernas','Máquina','P','Sentado en la máquina, cerrá las piernas hacia adentro y volvé con control.',2),
('standing-calf-raises','Gemelos de pie','Pantorrillas','Máquina','P','Subí en puntas de pie lo más alto posible y bajá estirando el talón.',2),
('seated-calf-raise','Gemelos sentado','Pantorrillas','Máquina','P','Sentado con peso sobre las rodillas, subí los talones y bajá completo.',2),
('calf-press-on-the-leg-press-machine','Gemelos en prensa','Pantorrillas','Máquina','P','En la prensa, empujá la plataforma solo con las puntas de los pies.',2),
('crunches','Abdominales crunch','Abdomen','Peso corporal','P','Acostado con rodillas flexionadas, despegá los hombros del piso contrayendo el abdomen.',2),
('sit-up','Abdominales completos','Abdomen','Peso corporal','P','Desde acostado, subí el torso hasta quedar sentado y bajá controlando.',2),
('reverse-crunch','Crunch inverso','Abdomen','Peso corporal','P','Acostado, llevá las rodillas al pecho despegando la cadera del piso.',2),
('plank','Plancha','Abdomen','Peso corporal','P','Apoyado en antebrazos y puntas de pie, sostené el cuerpo recto sin hundir la cadera.',2),
('russian-twist','Giros rusos','Abdomen','Peso corporal','I','Sentado con el torso inclinado atrás, girá de lado a lado tocando el piso.',2),
('hanging-leg-raise','Elevación de piernas colgado','Abdomen','Peso corporal','A','Colgado de la barra, subí las piernas sin balancearte y bajá despacio.',2),
('flat-bench-lying-leg-raise','Elevación de piernas en banco','Abdomen','Peso corporal','P','Acostado en un banco, subí las piernas rectas y bajalas sin tocar el piso.',2),
('cable-crunch','Crunch en polea','Abdomen','Polea','P','De rodillas frente a la polea alta, flexioná el torso hacia abajo con la soga junto a la cabeza.',2),
('ab-crunch-machine','Abdominales en máquina','Abdomen','Máquina','I','Sentado en la máquina, flexioná el torso contrayendo el abdomen.',2),
('oblique-crunches-on-the-floor','Crunch oblicuo','Abdomen','Peso corporal','P','Acostado de costado, subí el torso hacia la cadera trabajando el oblicuo.',2),
('dead-bug','Dead bug','Abdomen','Peso corporal','P','Boca arriba, extendé brazo y pierna opuestos sin despegar la zona lumbar del piso.',2),
('mountain-climbers','Escaladores','Cardio',null,'P','En posición de flexión, llevá las rodillas al pecho alternando rápido.',2),
('burpees','Burpees','Cardio','Peso corporal','I','Bajá a cuclillas, saltá atrás a plancha, volvé y terminá con un salto.',0),
('jumping-jacks','Saltos de tijera','Cardio','Peso corporal','P','Saltá abriendo piernas y brazos y volvé a cerrar.',0),
('rope-jumping','Salto a la soga','Cardio','Otro','I','Saltá con los pies juntos girando la soga con las muñecas.',2),
('box-jump-multiple-response','Saltos al cajón','Cardio','Otro','P','Saltá con ambos pies a un cajón y bajá con control.',2),
('running-treadmill','Cinta','Cardio','Máquina','P','Caminá o corré en la cinta al ritmo indicado.',2),
('bicycling-stationary','Bicicleta fija','Cardio','Máquina','P','Pedaleá a ritmo constante con la resistencia indicada.',2),
('elliptical-trainer','Elíptico','Cardio','Máquina','I','Movete en el elíptico manteniendo el torso erguido.',2),
('rowing-stationary','Remo ergómetro','Cardio','Máquina','I','Empujá con las piernas, después tirá con los brazos y volvé en orden inverso.',2),
('hamstring-stretch','Estiramiento de isquios','Movilidad',null,'P','Con la pierna extendida, inclinate hacia adelante hasta sentir el estiramiento y sostené.',2),
('quad-stretch','Estiramiento de cuádriceps','Movilidad','Otro','I','De pie, llevá el talón al glúteo sosteniendo el tobillo.',2),
('cat-stretch','Gato-camello','Movilidad',null,'P','En cuatro apoyos, redondeá y arqueá la espalda alternando despacio.',2),
('chest-and-front-of-shoulder-stretch','Estiramiento de pecho','Movilidad','Otro','P','Con el brazo apoyado en una pared, girá el cuerpo hacia afuera hasta sentir el pecho.',2),
('calf-stretch-hands-against-wall','Estiramiento de gemelos','Movilidad',null,'P','Con las manos en la pared y una pierna atrás, empujá el talón al piso.',2)
) v(s,n,g,e,l,c,i);
