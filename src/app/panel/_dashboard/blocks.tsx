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
