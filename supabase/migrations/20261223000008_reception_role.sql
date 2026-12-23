-- Rol recepción: registra ingresos, altas y cobros, sin ver métricas ni configurar el gym.
-- Va solo en su migración porque un valor nuevo de enum no se puede usar en la misma transacción.
alter type public.gym_role add value if not exists 'reception';
