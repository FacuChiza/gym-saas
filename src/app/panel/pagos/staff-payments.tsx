import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";
import type { Session } from "@/lib/auth";
import { fetchAll } from "@/lib/fetch-all";
import { formatDate, formatMoney, shiftMonth, todayAR } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export async function StaffPayments({
  session,
  month,
}: {
  session: Session;
  month?: string;
}) {
  const current = todayAR().slice(0, 7);
  const ym = month && /^\d{4}-\d{2}$/.test(month) ? month : current;
  const from = `${ym}-01`;
  const to = `${shiftMonth(ym, 1)}-01`;

  const supabase = await createClient();
  const list = await fetchAll((a, b) =>
    supabase
      .from("payments")
      .select(
        "id, receipt_number, paid_at, amount, method, plan_name, member_id, members(full_name)",
      )
      .eq("gym_id", session.gym.id)
      .gte("paid_at", from)
      .lt("paid_at", to)
      .order("paid_at", { ascending: false })
      .order("receipt_number", { ascending: false })
      .range(a, b),
  );
  const total = list.reduce((s, p) => s + p.amount, 0);
  const byMethod = new Map<string, number>();
  for (const p of list)
    byMethod.set(p.method, (byMethod.get(p.method) ?? 0) + p.amount);
  const title = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${from}T00:00:00Z`));

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Pagos</h1>
        <Link
          href={`/panel/pagos/exportar?mes=${ym}`}
          prefetch={false}
          className={buttonClass("secondary")}
        >
          <Download aria-hidden className="size-4" /> Exportar Excel
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={`/panel/pagos?mes=${shiftMonth(ym, -1)}`}
          className={buttonClass("ghost", "px-2")}
          aria-label="Mes anterior"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
        <p className="min-w-40 text-center font-medium capitalize">{title}</p>
        {ym < current ? (
          <Link
            href={`/panel/pagos?mes=${shiftMonth(ym, 1)}`}
            className={buttonClass("ghost", "px-2")}
            aria-label="Mes siguiente"
          >
            <ChevronRight aria-hidden className="size-5" />
          </Link>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-sm text-muted">Total cobrado</p>
          <p className="text-2xl font-semibold tabular-nums">
            {formatMoney(total)}
          </p>
          <p className="text-xs text-muted">{list.length} pagos</p>
        </Card>
        {(["cash", "transfer", "mercadopago"] as const).map((m) => (
          <Card key={m} className="p-4">
            <p className="text-sm text-muted">{METHOD_LABEL[m]}</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatMoney(byMethod.get(m) ?? 0)}
            </p>
          </Card>
        ))}
      </div>
      <Card className="overflow-hidden p-0">
        {list.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">
            Sin pagos este mes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">Recibo</th>
                  <th className="px-4 py-2 font-medium">Fecha</th>
                  <th className="px-4 py-2 font-medium">Socio</th>
                  <th className="px-4 py-2 font-medium">Plan</th>
                  <th className="px-4 py-2 font-medium">Medio</th>
                  <th className="px-4 py-2 text-right font-medium">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2">
                      <Link
                        href={`/panel/recibos/${p.id}`}
                        className="underline"
                      >
                        N° {p.receipt_number}
                      </Link>
                    </td>
                    <td className="px-4 py-2 tabular-nums">
                      {formatDate(p.paid_at)}
                    </td>
                    <td className="px-4 py-2">
                      <Link
                        href={`/panel/socios/${p.member_id}`}
                        className="hover:underline"
                      >
                        {p.members?.full_name}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-muted">{p.plan_name}</td>
                    <td className="px-4 py-2">{METHOD_LABEL[p.method]}</td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {formatMoney(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
