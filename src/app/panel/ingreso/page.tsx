import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { todayAR } from "@/lib/format";
import { asStatus } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { Reception } from "./reception";

export const metadata: Metadata = { title: "Ingreso" };

const time = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});

export default async function IngresoPage() {
  const session = await requireRole("owner", "trainer", "reception");
  const supabase = await createClient();
  const start = new Date(`${todayAR()}T00:00:00-03:00`).toISOString();
  const { data } = await supabase
    .from("checkins")
    .select("id, checked_at, status, member_id, members(full_name)")
    .eq("gym_id", session.gym.id)
    .gte("checked_at", start)
    .order("checked_at", { ascending: false })
    .limit(200);
  const list = data ?? [];
  const blocked = list.filter(
    (c) => c.status === "expired" || c.status === "never_paid",
  ).length;

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-semibold">Ingreso</h1>
        <p className="text-sm text-muted">
          Escaneá el QR del carnet con la cámara o con un lector USB, o buscá al
          socio por DNI o nombre.
        </p>
      </div>
      <Reception />
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-4 pb-2">
          <h2 className="font-semibold">Ingresos de hoy ({list.length})</h2>
          {blocked ? (
            <p className="text-sm text-danger">
              {blocked} con la cuota vencida
            </p>
          ) : null}
        </div>
        {list.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-muted">
            Todavía no entró nadie hoy.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-5 py-2.5">
                <span className="w-12 text-sm text-muted tabular-nums">
                  {time.format(new Date(c.checked_at))}
                </span>
                <Link
                  href={`/panel/socios/${c.member_id}`}
                  className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                >
                  {c.members?.full_name}
                </Link>
                <StatusBadge status={asStatus(c.status)} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
