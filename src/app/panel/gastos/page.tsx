import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BarList, Kpi } from "@/components/charts";
import { Button, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { fetchAll } from "@/lib/fetch-all";
import {
  formatCompactMoney,
  formatDate,
  formatMoney,
  monthLabel,
  shiftMonth,
  todayAR,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { EXPENSE_CATEGORIES } from "@/lib/validations/member";
import { deleteExpense } from "./actions";
import { ExpenseForm } from "./expense-form";

export const metadata: Metadata = { title: "Gastos y resultado" };

const MONTHS = 6;
const CATEGORY_LABEL = new Map<string, string>(EXPENSE_CATEGORIES);

export default async function ExpensesPage({
  searchParams,
}: PageProps<"/panel/gastos">) {
  const { gym } = await requireRole("owner");
  const { mes } = await searchParams;
  const current = todayAR().slice(0, 7);
  const ym =
    typeof mes === "string" && /^\d{4}-\d{2}$/.test(mes) && mes <= current
      ? mes
      : current;
  const fromYm = shiftMonth(ym, -(MONTHS - 1));
  const from = `${fromYm}-01`;
  const to = `${shiftMonth(ym, 1)}-01`;

  const supabase = await createClient();
  const [{ data: revenue }, extra, expenses] = await Promise.all([
    supabase.rpc("revenue_by_month", { p_gym_id: gym.id, p_from: from }),
    fetchAll((a, b) =>
      supabase
        .from("account_entries")
        .select("amount, entry_date")
        .eq("gym_id", gym.id)
        .eq("kind", "payment")
        .gte("entry_date", from)
        .lt("entry_date", to)
        .order("id")
        .range(a, b),
    ),
    fetchAll((a, b) =>
      supabase
        .from("expenses")
        .select("id, category, description, amount, spent_at")
        .eq("gym_id", gym.id)
        .gte("spent_at", from)
        .lt("spent_at", to)
        .order("spent_at", { ascending: false })
        .order("id")
        .range(a, b),
    ),
  ]);

  const months = Array.from({ length: MONTHS }, (_, i) =>
    shiftMonth(fromYm, i),
  );
  const rows = new Map(months.map((m) => [m, { income: 0, spent: 0 }]));
  for (const r of revenue ?? []) {
    const row = rows.get(r.month.slice(0, 7));
    if (row) row.income += Number(r.total);
  }
  for (const e of extra) {
    const row = rows.get(e.entry_date.slice(0, 7));
    if (row) row.income += e.amount;
  }
  for (const e of expenses) {
    const row = rows.get(e.spent_at.slice(0, 7));
    if (row) row.spent += e.amount;
  }
  const cur = rows.get(ym) ?? { income: 0, spent: 0 };
  const result = cur.income - cur.spent;
  const margin = cur.income ? Math.round((result / cur.income) * 100) : null;

  const thisMonth = expenses.filter((e) => e.spent_at.startsWith(ym));
  const byCategory = new Map<string, number>();
  for (const e of thisMonth)
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
  const maxAbs = Math.max(
    1,
    ...[...rows.values()].map((r) => Math.max(r.income, r.spent)),
  );

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Gastos y resultado</h1>
        <div className="flex items-center gap-1">
          <Link
            href={`/panel/gastos?mes=${shiftMonth(ym, -1)}`}
            aria-label="Mes anterior"
            className="rounded-ui p-2 hover:bg-border/50"
          >
            <ChevronLeft aria-hidden className="size-4" />
          </Link>
          <span className="min-w-32 text-center text-sm font-medium capitalize">
            {monthLabel(ym)}
          </span>
          {ym < current ? (
            <Link
              href={`/panel/gastos?mes=${shiftMonth(ym, 1)}`}
              aria-label="Mes siguiente"
              className="rounded-ui p-2 hover:bg-border/50"
            >
              <ChevronRight aria-hidden className="size-4" />
            </Link>
          ) : (
            <span className="size-8" />
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi
          label="Ingresos"
          value={formatMoney(cur.income)}
          hint="Cuotas y pagos a cuenta"
        />
        <Kpi
          label="Gastos"
          value={formatMoney(cur.spent)}
          hint={`${thisMonth.length} cargados`}
        />
        <Kpi
          label="Resultado"
          value={formatMoney(result)}
          tone={result >= 0 ? "up" : "down"}
          hint={
            margin === null
              ? "Sin ingresos este mes"
              : `${margin}% de lo que entró`
          }
        />
      </div>

      <Card>
        <h2 className="mb-1 font-semibold">Últimos {MONTHS} meses</h2>
        <p className="mb-4 text-sm text-muted">
          Ingresos contra gastos. El resultado es lo que queda.
        </p>
        <div className="mb-3 flex gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-brand" /> Ingresos
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-fg/35" /> Gastos
          </span>
        </div>
        <table className="w-full table-fixed text-sm">
          <caption className="sr-only">
            Ingresos, gastos y resultado por mes
          </caption>
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="w-20 py-1 font-medium">Mes</th>
              <th className="py-1 font-medium">
                <span className="sr-only">Barras</span>
              </th>
              <th className="w-28 py-1 text-right font-medium">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => {
              const r = rows.get(m) ?? { income: 0, spent: 0 };
              const res = r.income - r.spent;
              return (
                <tr key={m} className={m === ym ? "font-medium" : ""}>
                  <td className="py-1.5 capitalize">{monthLabel(m)}</td>
                  <td className="py-1.5">
                    <div
                      className="grid gap-0.5"
                      title={`Ingresos ${formatMoney(r.income)} · Gastos ${formatMoney(r.spent)}`}
                    >
                      <div
                        className="h-2.5 rounded-r-[4px] bg-brand"
                        style={{
                          width: `${Math.max(0.5, (r.income / maxAbs) * 100)}%`,
                        }}
                      />
                      <div
                        className="h-2.5 rounded-r-[4px] bg-fg/35"
                        style={{
                          width: `${Math.max(0.5, (r.spent / maxAbs) * 100)}%`,
                        }}
                      />
                    </div>
                  </td>
                  <td
                    className={`py-1.5 text-right tabular-nums ${res < 0 ? "text-danger" : ""}`}
                  >
                    {formatCompactMoney(res)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">Cargar gasto</h2>
          <ExpenseForm today={todayAR()} />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">En qué se fue la plata</h2>
          {byCategory.size === 0 ? (
            <p className="text-sm text-muted">
              No hay gastos cargados en {monthLabel(ym)}.
            </p>
          ) : (
            <BarList
              data={[...byCategory.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => ({
                  key: k,
                  label: CATEGORY_LABEL.get(k) ?? k,
                  value: v,
                  display: formatMoney(v),
                }))}
            />
          )}
        </Card>
      </div>

      {thisMonth.length > 0 ? (
        <Card className="p-0">
          <h2 className="px-4 pt-4 pb-2 font-semibold">
            Gastos de {monthLabel(ym)}
          </h2>
          <ul className="divide-y divide-border">
            {thisMonth.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium">
                    {CATEGORY_LABEL.get(e.category) ?? e.category}
                    {e.description ? ` · ${e.description}` : ""}
                  </p>
                  <p className="text-xs text-muted">{formatDate(e.spent_at)}</p>
                </div>
                <span className="text-sm tabular-nums">
                  {formatMoney(e.amount)}
                </span>
                <form action={deleteExpense.bind(null, e.id)}>
                  <Button
                    type="submit"
                    variant="ghost"
                    className="h-8 px-2 text-xs text-muted"
                    aria-label="Borrar gasto"
                  >
                    Borrar
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
