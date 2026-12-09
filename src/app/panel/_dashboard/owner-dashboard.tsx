import { Download, Plus } from "lucide-react";
import Link from "next/link";
import { BarList, ColumnChart, Kpi } from "@/components/charts";
import { buttonClass } from "@/components/ui";
import type { Session } from "@/lib/auth";
import {
  formatCompactMoney,
  formatMoney,
  monthLabel,
  shiftMonth,
  todayAR,
} from "@/lib/format";
import { METHOD_LABEL } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import {
  AlertList,
  AtRiskList,
  HeatmapPanel,
  Panel,
  PlansPanel,
  StatusPanel,
  splitAlerts,
} from "./blocks";
import { loadAttendance, loadMembers } from "./data";

const MONTHS = 8;

export async function OwnerDashboard({ session }: { session: Session }) {
  const today = todayAR();
  const ym = today.slice(0, 7);
  const prevYm = shiftMonth(ym, -1);
  const fromYm = shiftMonth(ym, -(MONTHS - 1));

  const supabase = await createClient();
  const [{ members, trainers }, { data: revenue }] = await Promise.all([
    loadMembers(session),
    supabase.rpc("revenue_by_month", {
      p_gym_id: session.gym.id,
      p_from: `${fromYm}-01`,
    }),
  ]);

  const attendance = await loadAttendance(session, members);
  const months = Array.from({ length: MONTHS }, (_, i) =>
    shiftMonth(fromYm, i),
  );
  const totals = new Map(months.map((m) => [m, { total: 0, payments: 0 }]));
  const methodsThisMonth = new Map<string, number>();
  for (const r of revenue ?? []) {
    const key = r.month.slice(0, 7);
    const t = totals.get(key);
    if (t) {
      t.total += Number(r.total);
      t.payments += Number(r.payments);
    }
    if (key === ym) methodsThisMonth.set(r.method, Number(r.total));
  }
  const cur = totals.get(ym) ?? { total: 0, payments: 0 };
  const prev = totals.get(prevYm) ?? { total: 0, payments: 0 };
  const ticketBase = cur.payments ? cur : prev;
  const ticket = ticketBase.payments
    ? Math.round(ticketBase.total / ticketBase.payments)
    : 0;

  const newThisMonth = members.filter(
    (m) => m.joinedAt.slice(0, 7) === ym,
  ).length;
  const upToDate = members.filter(
    (m) => m.status === "active" || m.status === "expiring",
  ).length;
  const upToDatePct = members.length
    ? Math.round((upToDate / members.length) * 100)
    : 0;
  const { expiring, expired } = splitAlerts(members);

  const monthName = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${ym}-01T00:00:00Z`));
  const prevName = monthLabel(prevYm);
  const methodTotal = [...methodsThisMonth.values()].reduce((a, b) => a + b, 0);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{session.gym.name}</p>
          <h1 className="text-2xl font-semibold">
            Hola, {session.fullName.split(" ")[0] || "hola"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/panel/pagos/exportar?mes=${ym}`}
            prefetch={false}
            className={buttonClass("secondary")}
          >
            <Download aria-hidden className="size-4" /> Pagos del mes
          </Link>
          <Link href="/panel/socios/nuevo" className={buttonClass("primary")}>
            <Plus aria-hidden className="size-4" /> Nuevo socio
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi
          label="Socios"
          value={String(members.length)}
          hint={`${newThisMonth} altas en ${monthName}`}
        />
        <Kpi
          label="Con la cuota al día"
          value={`${upToDatePct}%`}
          hint={`${upToDate} de ${members.length}`}
          tone={
            upToDatePct >= 75 ? "up" : upToDatePct < 60 ? "down" : "neutral"
          }
        />
        <Kpi
          label="Vencidos"
          value={String(expired.length)}
          hint={`y ${expiring.length} vencen esta semana`}
        />
        <Kpi
          label={`Cobrado en ${monthName}`}
          value={formatMoney(cur.total)}
          hint={`${cur.payments} pagos`}
        />
        <Kpi
          label={`Cobrado en ${prevName}`}
          value={formatMoney(prev.total)}
          hint={`${prev.payments} pagos`}
        />
        <Kpi
          label="Ticket promedio"
          value={formatMoney(ticket)}
          hint={`${trainers} entrenadores en el equipo`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Recaudación por mes"
          className="lg:col-span-2"
          action={
            <Link
              href="/panel/pagos"
              className="text-sm text-muted hover:text-fg hover:underline"
            >
              Ver pagos
            </Link>
          }
        >
          <ColumnChart
            caption={`Recaudación de los últimos ${MONTHS} meses`}
            partialLast
            data={months.map((m) => {
              const t = totals.get(m)?.total ?? 0;
              return {
                key: m,
                label: monthLabel(m),
                value: t,
                display: formatCompactMoney(t),
              };
            })}
          />
          <p className="text-xs text-muted">
            La última columna es el mes en curso.
          </p>
        </Panel>
        <Panel title={`Medios de pago en ${monthName}`}>
          {methodTotal === 0 ? (
            <p className="text-sm text-muted">Sin pagos este mes.</p>
          ) : (
            <BarList
              data={(["mercadopago", "transfer", "cash"] as const).map((m) => {
                const v = methodsThisMonth.get(m) ?? 0;
                return {
                  key: m,
                  label: METHOD_LABEL[m],
                  value: v,
                  display: `${formatMoney(v)} · ${Math.round((v / methodTotal) * 100)}%`,
                };
              })}
            />
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <HeatmapPanel heat={attendance.heat} visits30={attendance.visits30} />
        <AtRiskList members={attendance.atRisk} gymName={session.gym.name} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <StatusPanel members={members} />
        <PlansPanel members={members} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AlertList
          title="Vencen esta semana"
          members={expiring}
          gymName={session.gym.name}
          href="/panel/socios?estado=expiring"
          empty="Nadie vence en los próximos 7 días."
        />
        <AlertList
          title="Cuotas vencidas"
          members={expired}
          gymName={session.gym.name}
          href="/panel/socios?estado=expired"
          empty="No hay cuotas vencidas."
        />
      </div>
    </div>
  );
}
