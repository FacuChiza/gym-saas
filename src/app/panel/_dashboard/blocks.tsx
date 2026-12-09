import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { BarList, SegmentBar } from "@/components/charts";
import { Card } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { reminderText, STATUS_LABEL, whatsappLink } from "@/lib/members";
import { countBy, type DashMember } from "./data";

export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`grid content-start gap-4 p-5 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

export function StatusPanel({ members }: { members: DashMember[] }) {
  const c = countBy(members, (m) => m.status);
  return (
    <Panel title="Estado de las cuotas">
      <SegmentBar
        segments={[
          {
            key: "active",
            label: STATUS_LABEL.active,
            value: c.get("active") ?? 0,
            className: "bg-success",
            href: "/panel/socios?estado=active",
          },
          {
            key: "expiring",
            label: STATUS_LABEL.expiring,
            value: c.get("expiring") ?? 0,
            className: "bg-amber-500",
            href: "/panel/socios?estado=expiring",
          },
          {
            key: "expired",
            label: STATUS_LABEL.expired,
            value: c.get("expired") ?? 0,
            className: "bg-danger",
            href: "/panel/socios?estado=expired",
          },
          {
            key: "never_paid",
            label: STATUS_LABEL.never_paid,
            value: c.get("never_paid") ?? 0,
            className: "bg-muted/50",
            href: "/panel/socios?estado=never_paid",
          },
        ]}
      />
    </Panel>
  );
}

export function PlansPanel({ members }: { members: DashMember[] }) {
  const c = countBy(members, (m) => m.planName ?? "Sin plan");
  const data = [...c.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      key: label,
      label,
      value,
      display: `${value} socios`,
    }));
  return (
    <Panel title="Socios por plan">
      {data.length ? (
        <BarList data={data} />
      ) : (
        <p className="text-sm text-muted">Todavía no hay socios.</p>
      )}
    </Panel>
  );
}

export function AlertList({
  title,
  members,
  gymName,
  href,
  empty,
}: {
  title: string;
  members: DashMember[];
  gymName: string;
  href: string;
  empty: string;
}) {
  const shown = members.slice(0, 6);
  return (
    <Panel
      title={`${title} (${members.length})`}
      action={
        members.length > shown.length ? (
          <Link
            href={href}
            className="text-sm text-muted hover:text-fg hover:underline"
          >
            Ver todos
          </Link>
        ) : null
      }
    >
      {shown.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="-mx-2 grid">
          {shown.map((m) => {
            const date = formatDate(m.paidUntil);
            return (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-ui px-2 py-2 hover:bg-bg"
              >
                <Link href={`/panel/socios/${m.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.fullName}</p>
                  <p className="text-xs text-muted">
                    {m.status === "expired" ? "Venció" : "Vence"} el {date}
                    {m.planName ? ` · ${m.planName}` : ""}
                  </p>
                </Link>
                {m.phone ? (
                  <a
                    href={whatsappLink(
                      m.phone,
                      reminderText(
                        m.fullName,
                        gymName,
                        m.status,
                        m.paidUntil,
                        date,
                      ),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success hover:bg-success/25"
                    aria-label={`Escribir por WhatsApp a ${m.fullName}`}
                    title="Recordatorio por WhatsApp"
                  >
                    <MessageCircle aria-hidden className="size-4" />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export function splitAlerts(members: DashMember[]) {
  const expiring = members
    .filter((m) => m.status === "expiring")
    .sort((a, b) => (a.paidUntil ?? "").localeCompare(b.paidUntil ?? ""));
  const expired = members
    .filter((m) => m.status === "expired")
    .sort((a, b) => (b.paidUntil ?? "").localeCompare(a.paidUntil ?? ""));
  return { expiring, expired };
}

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);

/** Mapa de calor día × hora, un solo tono de la marca: más oscuro = más gente. */
export function HeatmapPanel({
  heat,
  visits30,
}: {
  heat: { dow: number; hour: number; total: number }[];
  visits30: number;
}) {
  const grid = new Map(
    heat.map((h) => [`${h.dow}-${h.hour}`, Number(h.total)]),
  );
  const max = Math.max(1, ...heat.map((h) => Number(h.total)));
  let peak = { dow: 0, hour: 0, total: 0 };
  for (const h of heat)
    if (Number(h.total) > peak.total)
      peak = { dow: h.dow, hour: h.hour, total: Number(h.total) };
  return (
    <Panel
      title="Horarios con más gente (últimos 30 días)"
      className="lg:col-span-2"
    >
      <p className="-mt-2 text-sm text-muted">
        {visits30} ingresos.
        {peak.total
          ? ` Pico: ${DAYS[peak.dow - 1]} de ${peak.hour} a ${peak.hour + 1} h.`
          : " Todavía no hay ingresos registrados."}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] table-fixed border-separate border-spacing-0.5 text-[11px]">
          <thead>
            <tr>
              <th className="w-9" />
              {HOURS.map((h) => (
                <th key={h} scope="col" className="font-normal text-muted">
                  {h % 3 === 0 ? h : ""}
                  <span className="sr-only">{h} h</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((d, i) => (
              <tr key={d}>
                <th
                  scope="row"
                  className="pr-1 text-left font-normal text-muted"
                >
                  {d}
                </th>
                {HOURS.map((h) => {
                  const v = grid.get(`${i + 1}-${h}`) ?? 0;
                  return (
                    <td
                      key={h}
                      title={`${d} ${h}:00 a ${h + 1}:00 · ${v} ingresos`}
                      className="h-6 rounded-[3px]"
                      style={{
                        background: v
                          ? `color-mix(in oklab, var(--brand) ${Math.round(15 + (v / max) * 85)}%, var(--surface))`
                          : "color-mix(in oklab, var(--border) 50%, transparent)",
                      }}
                    >
                      <span className="sr-only">{v}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted">
        <span>Menos</span>
        {[15, 40, 65, 100].map((p) => (
          <span
            key={p}
            aria-hidden
            className="size-3 rounded-[3px]"
            style={{
              background: `color-mix(in oklab, var(--brand) ${p}%, var(--surface))`,
            }}
          />
        ))}
        <span>Más</span>
      </div>
    </Panel>
  );
}

export function AtRiskList({
  members,
  gymName,
}: {
  members: (DashMember & { daysAway: number | null })[];
  gymName: string;
}) {
  const shown = members.slice(0, 6);
  return (
    <Panel title={`Dejaron de venir (${members.length})`}>
      <p className="-mt-2 text-sm text-muted">
        Al día con la cuota pero sin venir hace 14 días o más. Riesgo de baja.
      </p>
      {shown.length === 0 ? (
        <p className="text-sm text-muted">
          Todos vinieron en las últimas dos semanas.
        </p>
      ) : (
        <ul className="-mx-2 grid">
          {shown.map((m) => (
            <li
              key={m.id}
              className="flex items-center gap-3 rounded-ui px-2 py-2 hover:bg-bg"
            >
              <Link href={`/panel/socios/${m.id}`} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.fullName}</p>
                <p className="text-xs text-muted">
                  {m.daysAway === null
                    ? "Sin ingresos registrados"
                    : `Último ingreso hace ${m.daysAway} días`}
                </p>
              </Link>
              {m.phone ? (
                <a
                  href={whatsappLink(
                    m.phone,
                    `Hola ${m.fullName.split(" ")[0]}! Te extrañamos en ${gymName}. ¿Todo bien? Cuando quieras volver, te esperamos.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success hover:bg-success/25"
                  aria-label={`Escribir por WhatsApp a ${m.fullName}`}
                  title="Mensaje por WhatsApp"
                >
                  <MessageCircle aria-hidden className="size-4" />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
