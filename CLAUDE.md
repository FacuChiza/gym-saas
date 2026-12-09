# gym-saas

@AGENTS.md

## Qué es
SaaS multi-gimnasio: socios, cuotas, recibos internos, carnet digital, rutinas y alertas. Roles: dueño, entrenador, socio. Cada gym tiene su branding (logo, color, WhatsApp).

## Comandos
- `pnpm dev` / `pnpm build` / `pnpm typecheck` / `pnpm lint`
- `pnpm db:types`: regenera `src/lib/database.types.ts` (requiere `supabase link`)

## Arquitectura
- Next.js 16 App Router, TypeScript strict, Tailwind 4. `cacheComponents` apagado: casi todo es por usuario.
- Supabase: Postgres + Auth + Storage. El esquema vive en `supabase/migrations/` (SQL, no ORM, porque la seguridad está en RLS).
- Multi-tenant por `gym_id` + RLS. Permisos con `has_gym_role(gym_id, roles[])`. El gym activo sale de `gym_memberships` (cookie `gym_activo` si hay varios).
- Auth: `src/proxy.ts` refresca sesión y protege `/panel` y `/onboarding`. `src/lib/auth.ts` es la capa de acceso: `getSession()` / `requireRole()` en cada página y server action.
- `createAdminClient()` saltea RLS: solo después de `requireRole`.
- Login con marca del gym en `/g/[slug]`.

## Convenciones
- UI propia en `src/components/ui.tsx` (shadcn no es alcanzable desde el entorno de Claude).
- Textos en español rioplatense.
- Forms: server action + `useActionState` + Zod en `src/lib/validations/`.

## Cuidado con
- Toda tabla nueva con `gym_id` necesita RLS antes de usarse.
- Recibos son internos, no factura ARCA.
