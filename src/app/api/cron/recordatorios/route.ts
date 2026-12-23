import type { NextRequest } from "next/server";
import { formatDate, todayAR } from "@/lib/format";
import { type PushPayload, pushConfigured, sendPush } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Corre una vez por día (vercel.json). Avisa por push a los socios:
 * cuota que vence en 3 días, hoy o venció ayer, y a quien hace exactamente una semana que no viene.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }
  if (!pushConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ skipped: "faltan variables de entorno" });
  }

  const db = createAdminClient();
  const today = todayAR();
  const shift = (days: number) => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const in3 = shift(3);
  const yesterday = shift(-1);

  const weekAgoStart = new Date(`${shift(-7)}T03:00:00Z`).toISOString();
  const weekAgoEnd = new Date(`${shift(-6)}T03:00:00Z`).toISOString();

  const [{ data: due }, { data: idle }] = await Promise.all([
    db
      .from("member_status")
      .select("member_id, paid_until")
      .in("paid_until", [in3, today, yesterday]),
    db
      .from("member_last_checkin")
      .select("member_id")
      .gte("last_checkin", weekAgoStart)
      .lt("last_checkin", weekAgoEnd),
  ]);

  const messages = new Map<string, PushPayload>();
  for (const d of due ?? []) {
    if (!d.member_id || !d.paid_until) continue;
    const body =
      d.paid_until === in3
        ? `Tu cuota vence el ${formatDate(d.paid_until)}. Pagala y seguí entrenando.`
        : d.paid_until === today
          ? "Tu cuota vence hoy. Acercate a recepción para renovarla."
          : "Tu cuota venció ayer. Renovala para seguir entrando.";
    messages.set(d.member_id, { title: "", body, url: "/panel/pagos" });
  }
  for (const i of idle ?? []) {
    if (!i.member_id || messages.has(i.member_id)) continue;
    messages.set(i.member_id, {
      title: "",
      body: "Hace una semana que no venís. ¡Te esperamos!",
      url: "/panel/rutina",
    });
  }
  if (messages.size === 0) return Response.json({ sent: 0 });

  const { data: members } = await db
    .from("members")
    .select("id, user_id, gym_id, gyms(name, suspended_at)")
    .in("id", [...messages.keys()])
    .is("archived_at", null)
    .not("user_id", "is", null);
  const targets = (members ?? []).filter(
    (m) => m.user_id && !m.gyms?.suspended_at,
  );
  if (targets.length === 0) return Response.json({ sent: 0 });

  const { data: subs } = await db
    .from("push_subscriptions")
    .select("user_id, gym_id, endpoint, p256dh, auth")
    .in(
      "user_id",
      targets.map((m) => m.user_id as string),
    );

  let sent = 0;
  const gone: string[] = [];
  for (const m of targets) {
    const mine = (subs ?? []).filter(
      (s) => s.user_id === m.user_id && s.gym_id === m.gym_id,
    );
    const msg = messages.get(m.id);
    if (!mine.length || !msg) continue;
    const res = await sendPush(mine, {
      ...msg,
      title: m.gyms?.name ?? "Tu gimnasio",
    });
    sent += res.sent;
    gone.push(...res.gone);
  }
  if (gone.length)
    await db.from("push_subscriptions").delete().in("endpoint", gone);
  return Response.json({ sent, removed: gone.length });
}
