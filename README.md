# gym-saas

App web (PWA) para gimnasios, pensada para venderse a varios gimnasios con la misma base y cambiando solo la marca de cada uno (logo, color y WhatsApp).

Cubre los tres roles de un gimnasio:

- **Dueño**: socios, planes y precios, registro de pagos con recibo, métricas de recaudación y morosidad, equipo de entrenadores, ajustes de marca.
- **Entrenador**: socios y su estado de cuota, rutinas por día (en pantalla o desde Excel) asignadas a socios, biblioteca de ejercicios.
- **Socio**: inicio con accesos grandes (rutina, carnet, pagos, ejercicios, cuenta), su rutina día por día con fotos de cada ejercicio, descarga en Excel o PDF, historial de pagos, recibos y carnet digital con QR.

Los recibos son **internos**: marcan que la cuota se pagó y renuevan el carnet. No son factura de ARCA.

## Stack

| Pieza | Uso |
| --- | --- |
| Next.js 16 (App Router) + React 19 | App y server actions. `src/proxy.ts` reemplaza al middleware |
| TypeScript strict | Todo el código |
| Tailwind CSS 4 | Estilos con tokens propios y modo oscuro |
| Supabase | Postgres, Auth y Storage. La seguridad multi-gimnasio vive en RLS |
| Vercel | Deploy automático desde `main`, región `gru1` (São Paulo) |
| exceljs, qrcode, zod, lucide-react | Importar/exportar Excel, QR del carnet, validación, íconos |
| Biome | Lint y formato |

## Correrlo en local

Requisitos: Node 20 o más, pnpm y un proyecto de Supabase.

1. Aplicar el esquema: correr en orden los archivos de `supabase/migrations/` (con `supabase link` + `supabase db push`, o pegándolos en el SQL Editor).
2. Copiar `.env.example` a `.env.local` y completar las variables (ver abajo).
3. En Supabase, Authentication > URL Configuration: poner la URL de la app como Site URL y agregar `http://localhost:3000/**` a Redirect URLs.
4. `pnpm install` y `pnpm dev`.
5. Entrar a `/registro`, crear la cuenta del dueño y después el gimnasio.

Comandos:

```bash
pnpm dev         # desarrollo
pnpm build       # build de producción
pnpm typecheck   # tsc --noEmit
pnpm lint        # biome
pnpm db:types    # regenera src/lib/database.types.ts (requiere supabase link)
PGTEST_URL=postgres://postgres@localhost:5432/postgres pnpm test:db   # tests de base de datos
```

### Variables de entorno

| Variable | Dónde se usa | Notas |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente y servidor | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Cliente y servidor | Clave publicable (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor | Para invitar staff, dar acceso a socios y mandar los recordatorios. Nunca con prefijo `NEXT_PUBLIC_` ni en el repo |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Push | Claves de notificaciones (`npx web-push generate-vapid-keys`) |
| `CRON_SECRET` | `/api/cron/recordatorios` | Vercel lo manda en el cron diario (9 h de Argentina) |

### Gimnasio de demo

`supabase/seed/demo_titan.sql` crea "Titán Fitness", un gimnasio ficticio con 74 socios, 3 entrenadores, 4 planes y 8 meses de pagos, para ver la app con datos sin usar datos reales. Antes de correrlo, reemplazar `__OWNER_EMAIL__` por el email de una cuenta ya registrada: esa cuenta queda como dueña. `demo_titan_rutinas.sql` agrega dos rutinas asignadas a 40 socios.

## Rutas por rol

| Ruta | Dueño | Entrenador | Recepción | Socio |
| --- | --- | --- | --- | --- |
| `/panel` | Métricas y alertas | Resumen de socios | Va a Ingreso | Inicio con accesos grandes |
| `/panel/ingreso` | Escanear carnet (cámara o lector USB), DNI o nombre | Igual | Igual | |
| `/panel/socios` | Lista, alta, ficha, cobros, estado de cuenta, importar/exportar Excel | Lista, ficha y cargas | Lista, alta, cobros y estado de cuenta | |
| `/panel/pagos` | Pagos por mes, exportar Excel | | | Mis pagos, saldo y recibos |
| `/panel/gastos` | Gastos y resultado mensual | | | |
| `/panel/clases` | Grilla semanal, anotados | Igual | Anotados | Reservar lugar |
| `/panel/planes` | Planes y precios | | | |
| `/panel/rutinas` | Rutinas: crear, importar Excel, editar, asignar, exportar | Igual | | |
| `/panel/ejercicios` | Biblioteca y ejercicios propios con fotos o video | Igual | | Biblioteca |
| `/panel/equipo` | Entrenadores y recepción | | | |
| `/panel/ajustes` | Marca del gimnasio y kiosco | | | |
| `/panel/carnet` | | | | Carnet con QR |
| `/panel/rutina` | | | | Mi rutina por día y anotar cargas |
| `/panel/progreso` | | | | Mi progreso por ejercicio |
| `/panel/rutinas/[id]/excel`, `/imprimir` | Descarga | Descarga | | Descarga de la rutina asignada |
| `/panel/cuenta` | | | | Mis datos, saldo, avisos y contraseña |
| `/panel/recibos/[id]` | Recibo imprimible | | Recibo imprimible | Recibo propio |

Rutas públicas:

- `/login`, `/registro`, `/recuperar`, `/nueva-clave`: acceso.
- `/g/[slug]`: login con la marca de cada gimnasio.
- `/kiosco/[token]`: kiosco de autoingreso para una tablet en la entrada (DNI o llavero RFID). El link está en Ajustes y se puede regenerar.
- `/legal/terminos`, `/legal/privacidad`: borradores (completar los datos entre corchetes y revisar con un abogado).
- `/admin`: admin de plataforma (solo usuarios en la tabla `platform_admins`). Lista todos los gyms y permite suspenderlos.
- `/carnet/[token]`: verificación del carnet al escanear el QR (verde si está al día, rojo si venció). Si lo abre un dueño o entrenador logueado, puede registrar el ingreso desde ahí.

El dueño puede ver la app como entrenador, recepción o socio desde la barra "Ver como", sin cambiar de cuenta. Si tiene más de un gimnasio, los cambia desde el selector del encabezado.

## Cómo está armado

- Multi-gimnasio por `gym_id` en cada tabla, con RLS. Los permisos salen de `has_gym_role(gym_id, roles[])`.
- `src/lib/auth.ts` es la capa de acceso: cada página y server action llama a `getSession()` o `requireRole()`.
- Los pagos entran por la función `register_payment`, que encadena el período de la cuota y numera el recibo por gimnasio.
- El estado de cada socio (al día, por vencer, vencido, sin pagos) lo calcula la vista `member_status`.
- Estado de cuenta: `account_entries` guarda cargos, descuentos y pagos a cuenta aparte de las cuotas. Una cuota pagada con `register_payment` queda saldada sola, así que el saldo (`member_balance`) solo suma esos movimientos.
- Las reservas de clases entran por `book_class`, que controla el cupo con un lock por clase y fecha.
- Las consultas grandes usan `fetchAll` (`src/lib/fetch-all.ts`) para pasar el corte de 1000 filas de Supabase.
- Tests: `supabase/tests/db_test.sql` corre todas las migraciones en un Postgres común y prueba permisos por rol, cobros, saldo, cupos, cargas, kiosco y admin.

## Estado

Hecho:

- Base multi-gimnasio, roles, login con marca, recuperación de contraseña, PWA.
- Socios: alta manual e importación desde Excel con plantilla, ficha, archivo.
- Planes, pagos en efectivo, transferencia y Mercado Pago (registrados a mano), recibo imprimible, carnet QR de 30 días.
- Panel del dueño con recaudación por mes, medios de pago, estado de cuotas, socios por plan y recordatorios por WhatsApp (enlace `wa.me` con mensaje armado).

- Biblioteca de 115 ejercicios con fotos del movimiento y explicación en español, por grupo muscular. Imágenes de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público), servidas desde `public/ejercicios`.
- Rutinas por día armadas en pantalla o importadas desde Excel (columnas Día, Ejercicio, Series, Reps, Carga, Descanso, Notas), asignadas a socios y descargables en Excel o PDF.
- Control de ingreso con el carnet: registro de asistencias, aviso de cuota vencida en recepción, mapa de horarios con más gente y lista de socios que dejaron de venir.

- Rol recepción, estado de cuenta por socio, gastos y resultado mensual, clases con cupo y reservas, registro de cargas y progreso, ejercicios propios con fotos o video, recordatorios push diarios, admin de plataforma con suspensión, límite de intentos en el kiosco.

Próximo (depende de cuentas externas):

- Pago online del socio con Mercado Pago y, más adelante, débito automático.
- Mails desde dominio propio (SMTP) y WhatsApp automático con la API de Meta.
- Factura electrónica de ARCA.
