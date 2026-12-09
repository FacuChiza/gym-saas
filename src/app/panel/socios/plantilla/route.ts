import { requireRole } from "@/lib/auth";
import { buildWorkbook, xlsxResponse } from "@/lib/excel";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  const { data: plans } = await supabase
    .from("plans")
    .select("name")
    .eq("gym_id", gym.id)
    .eq("active", true);
  const planNames = (plans ?? []).map((p) => p.name);

  const { wb, ws } = await buildWorkbook(
    "Socios",
    [
      { header: "Nombre y apellido", key: "name", width: 28 },
      { header: "DNI", key: "dni", width: 12 },
      { header: "Teléfono", key: "phone", width: 16 },
      { header: "Email", key: "email", width: 28 },
      { header: "Plan", key: "plan", width: 22 },
      { header: "Pagado hasta", key: "paidUntil", width: 14 },
    ],
    [
      {
        name: "Ejemplo Pérez (borrar esta fila)",
        dni: "30111222",
        phone: "5493511234567",
        email: "ejemplo@mail.com",
        plan: planNames[0] ?? "",
        paidUntil: "31/12/2026",
      },
    ],
    gym.brandColor,
  );
  if (planNames.length > 0) {
    for (let r = 2; r <= 500; r++) {
      ws.getCell(`E${r}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`"${planNames.join(",").replace(/"/g, "")}"`],
      };
    }
  }
  return xlsxResponse(wb, "plantilla-socios.xlsx");
}
