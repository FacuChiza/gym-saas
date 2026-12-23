import type { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth";
import { buildWorkbook, xlsxResponse } from "@/lib/excel";
import { fetchAll } from "@/lib/fetch-all";
import { todayAR } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { gym } = await requireRole("owner");
  const mes = request.nextUrl.searchParams.get("mes");
  const ym = mes && /^\d{4}-\d{2}$/.test(mes) ? mes : todayAR().slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);

  const supabase = await createClient();
  const data = await fetchAll((a, b) =>
    supabase
      .from("payments")
      .select(
        "receipt_number, paid_at, amount, method, plan_name, period_start, period_end, notes, members(full_name, dni)",
      )
      .eq("gym_id", gym.id)
      .gte("paid_at", `${ym}-01`)
      .lt("paid_at", next)
      .order("receipt_number")
      .range(a, b),
  );

  const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const { wb, ws } = await buildWorkbook(
    `Pagos ${ym}`,
    [
      { header: "Recibo", key: "n", width: 10 },
      { header: "Fecha", key: "date", width: 12 },
      { header: "Socio", key: "name", width: 28 },
      { header: "DNI", key: "dni", width: 12 },
      { header: "Plan", key: "plan", width: 20 },
      { header: "Desde", key: "from", width: 12 },
      { header: "Hasta", key: "to", width: 12 },
      { header: "Medio", key: "method", width: 15 },
      { header: "Monto", key: "amount", width: 14 },
      { header: "Nota", key: "notes", width: 30 },
    ],
    (data ?? []).map((p) => ({
      n: p.receipt_number,
      date: d(p.paid_at),
      name: p.members?.full_name,
      dni: p.members?.dni,
      plan: p.plan_name,
      from: d(p.period_start),
      to: d(p.period_end),
      method: METHOD_LABEL[p.method],
      amount: p.amount,
      notes: p.notes,
    })),
    gym.brandColor,
  );
  ws.getColumn("amount").numFmt = '"$" #,##0';
  for (const key of ["date", "from", "to"])
    ws.getColumn(key).numFmt = "dd/mm/yyyy";
  const total = ws.addRow({
    method: "Total",
    amount: (data ?? []).reduce((s, p) => s + p.amount, 0),
  });
  total.font = { bold: true };
  return xlsxResponse(wb, `pagos-${gym.slug}-${ym}.xlsx`);
}
