import { Download, MessageCircle, Plus, Search, Upload } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { buttonClass, Card, Input } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { fetchAll } from "@/lib/fetch-all";
import { formatDate } from "@/lib/format";
import {
  asStatus,
  type MemberStatus,
  STATUS_LABEL,
  whatsappLink,
} from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Socios" };

const FILTERS: (MemberStatus | "todos")[] = [
  "todos",
  "active",
  "expiring",
  "expired",
  "never_paid",
];

export default async function MembersPage({
  searchParams,
}: PageProps<"/panel/socios">) {
  const session = await requireRole("owner", "trainer", "reception");
  const { q, estado } = await searchParams;
  const query = typeof q === "string" ? q.trim().toLowerCase() : "";
  const filter =
    typeof estado === "string" && FILTERS.includes(estado as MemberStatus)
      ? estado
      : "todos";

  const supabase = await createClient();
  const [members, statuses] = await Promise.all([
    fetchAll((a, b) =>
      supabase
        .from("members")
        .select("id, full_name, dni, phone, plans(name)")
        .eq("gym_id", session.gym.id)
        .is("archived_at", null)
        .order("full_name")
        .order("id")
        .range(a, b),
    ),
    fetchAll((a, b) =>
      supabase
        .from("member_status")
        .select("member_id, status, paid_until")
        .eq("gym_id", session.gym.id)
        .order("member_id")
        .range(a, b),
    ),
  ]);
  const byId = new Map(statuses.map((s) => [s.member_id, s]));

  const rows = members
    .map((m) => ({
      ...m,
      status: asStatus(byId.get(m.id)?.status),
      paidUntil: byId.get(m.id)?.paid_until ?? null,
    }))
    .filter((m) => filter === "todos" || m.status === filter)
    .filter(
      (m) =>
        !query ||
        m.full_name.toLowerCase().includes(query) ||
        m.dni?.includes(query),
    );

  const counts = new Map<string, number>();
  for (const m of members) {
    const s = asStatus(byId.get(m.id)?.status);
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const isOwner = session.role === "owner";

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Socios</h1>
        {isOwner || session.role === "reception" ? (
          <div className="flex flex-wrap gap-2">
            {isOwner ? (
              <>
                <Link
                  href="/panel/socios/exportar"
                  className={buttonClass("secondary")}
                  prefetch={false}
                >
                  <Download aria-hidden className="size-4" /> Exportar
                </Link>
                <Link
                  href="/panel/socios/importar"
                  className={buttonClass("secondary")}
                >
                  <Upload aria-hidden className="size-4" /> Importar Excel
                </Link>
              </>
            ) : null}
            <Link href="/panel/socios/nuevo" className={buttonClass("primary")}>
              <Plus aria-hidden className="size-4" /> Nuevo socio
            </Link>
          </div>
        ) : null}
      </div>

      <search>
        <form className="flex flex-wrap gap-2">
          <div className="relative min-w-56 flex-1">
            <Search
              aria-hidden
              className="absolute top-3 left-3 size-4 text-muted"
            />
            <Input
              name="q"
              defaultValue={query}
              placeholder="Buscar por nombre o DNI"
              className="pl-9"
              aria-label="Buscar socio"
            />
          </div>
          {filter !== "todos" ? (
            <input type="hidden" name="estado" value={filter} />
          ) : null}
        </form>
      </search>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const n =
            f === "todos" ? (members?.length ?? 0) : (counts.get(f) ?? 0);
          const params = new URLSearchParams({
            ...(query ? { q: query } : {}),
            ...(f !== "todos" ? { estado: f } : {}),
          });
          return (
            <Link
              key={f}
              href={`/panel/socios?${params}`}
              aria-current={filter === f ? "true" : undefined}
              className="rounded-full border border-border px-3 py-1 text-sm text-muted hover:text-fg aria-[current=true]:border-fg aria-[current=true]:text-fg"
            >
              {f === "todos" ? "Todos" : STATUS_LABEL[f]}{" "}
              <span className="tabular-nums">({n})</span>
            </Link>
          );
        })}
      </div>

      <Card className="overflow-hidden p-0">
        {rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">
            No hay socios con ese filtro.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-4 py-3">
                <Link
                  href={`/panel/socios/${m.id}`}
                  className="min-w-0 flex-1 hover:underline"
                >
                  <p className="truncate font-medium">{m.full_name}</p>
                  <p className="truncate text-xs text-muted">
                    {m.plans?.name ?? "Sin plan"} ·{" "}
                    {m.paidUntil
                      ? `Pago hasta ${formatDate(m.paidUntil)}`
                      : "Sin pagos"}
                  </p>
                </Link>
                <StatusBadge status={m.status} />
                {m.phone &&
                (m.status === "expired" || m.status === "expiring") ? (
                  <a
                    href={whatsappLink(
                      m.phone,
                      m.status === "expired"
                        ? `Hola ${m.full_name.split(" ")[0]}! Te escribimos de ${session.gym.name}: tu cuota venció el ${formatDate(m.paidUntil)}. Cuando puedas, acercate a renovarla. ¡Te esperamos!`
                        : `Hola ${m.full_name.split(" ")[0]}! Te recordamos que tu cuota en ${session.gym.name} vence el ${formatDate(m.paidUntil)}.`,
                    )}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Escribir por WhatsApp a ${m.full_name}`}
                    className={buttonClass("ghost", "h-9 px-2")}
                  >
                    <MessageCircle aria-hidden className="size-4" />
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
