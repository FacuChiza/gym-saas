-- Recaudación mensual por medio de pago, agregada en la base para no depender
-- del límite de filas de la API. security invoker: aplica el RLS de payments
-- (solo el dueño ve montos).
create or replace function public.revenue_by_month(p_gym_id uuid, p_from date)
returns table (month date, method public.payment_method, total bigint, payments bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select date_trunc('month', p.paid_at)::date as month,
         p.method,
         sum(p.amount)::bigint as total,
         count(*)::bigint as payments
  from public.payments p
  where p.gym_id = p_gym_id
    and p.paid_at >= p_from
  group by 1, 2
  order by 1, 2;
$$;

revoke execute on function public.revenue_by_month(uuid, date) from public, anon;
grant execute on function public.revenue_by_month(uuid, date) to authenticated;
