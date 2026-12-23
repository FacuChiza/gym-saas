import { requireRole } from "@/lib/auth";
import { buildWorkbook, xlsxResponse } from "@/lib/excel";
import { fetchAll } from "@/lib/fetch-all";
import { asStatus, STATUS_LABEL } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  const [members, statuses] = await Promise.all([
    fetchAll((a, b) =>
      supabase
        .from("members")
        .select(
          "id, full_name, dni, phone, email, joined_at, notes, plans(name)",
        )
        .eq("gym_id", gym.id)
        .is("archived_at", null)
        .order("full_name")
        .order("id")
        .range(a, b),
    ),
    fetchAll((a, b) =>
      supabase
        .from("member_status")
        .select("member_id, status, paid_until")
        .eq("gym_id", gym.id)
        .order("member_id")
        .range(a, b),
    ),
  ]);
  const byId = new Map(statuses.map((s) => [s.member_id, s]));
  const { wb, ws } = await buildWorkbook(
    "Socios",
    [
      { header: "Nombre y apellido", key: "name", width: 28 },
      { header: "DNI", key: "dni", width: 12 },
      { header: "Teléfono", key: "phone", width: 16 },
      { header: "Email", key: "email", width: 28 },
      { header: "Plan", key: "plan", width: 20 },
      { header: "Estado", key: "status", width: 12 },
      { header: "Pagado hasta", key: "paidUntil", width: 14 },
      { header: "Fecha de alta", key: "joined", width: 14 },
      { header: "Notas", key: "notes", width: 30 },
    ],
    members.map((m) => {
      const s = byId.get(m.id);
      return {
        name: m.full_name,
        dni: m.dni,
        phone: m.phone,
        email: m.email,
        plan: m.plans?.name ?? "",
        status: STATUS_LABEL[asStatus(s?.status)],
        paidUntil: s?.paid_until ? new Date(`${s.paid_until}T00:00:00Z`) : null,
        joined: new Date(`${m.joined_at}T00:00:00Z`),
        notes: m.notes,
      };
    }),
    gym.brandColor,
  );
  for (const key of ["paidUntil", "joined"])
    ws.getColumn(key).numFmt = "dd/mm/yyyy";
  return xlsxResponse(wb, `socios-${gym.slug}.xlsx`);
}
