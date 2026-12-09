# gym-saas

App para gimnasios: socios, cuotas, recibos internos, carnet digital, rutinas y alertas por WhatsApp.

## Puesta en marcha
1. Crear un proyecto en Supabase y correr `supabase/migrations/*.sql` (o `supabase link` + `supabase db push`).
2. Copiar `.env.example` a `.env.local` y completar URL, publishable key y service role key.
3. `pnpm install && pnpm dev`.
4. Entrar a `/registro`, crear la cuenta del dueño y el gimnasio.
