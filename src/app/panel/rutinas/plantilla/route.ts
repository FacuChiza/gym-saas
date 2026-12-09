import { requireRole } from "@/lib/auth";
import { buildWorkbook, xlsxResponse } from "@/lib/excel";
import { ROUTINE_COLUMNS } from "@/lib/routines";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { gym } = await requireRole("owner", "trainer");
  const { wb } = await buildWorkbook(
    "Rutina",
    ROUTINE_COLUMNS,
    [
      {
        day: 1,
        exercise: "Sentadilla con barra",
        sets: "4",
        reps: "8-10",
        load: "40 kg",
        rest: "90s",
        notes: "Bajar controlado",
      },
      {
        day: 1,
        exercise: "Prensa de piernas",
        sets: "3",
        reps: "12",
        load: "",
        rest: "60s",
        notes: "",
      },
      {
        day: 2,
        exercise: "Press de banca con barra",
        sets: "4",
        reps: "10",
        load: "",
        rest: "90s",
        notes: "",
      },
      {
        day: 2,
        exercise: "Jalón al pecho agarre ancho",
        sets: "4",
        reps: "12",
        load: "",
        rest: "60s",
        notes: "",
      },
    ],
    gym.brandColor,
  );

  const supabase = await createClient();
  const { data: exercises } = await supabase
    .from("exercises")
    .select("name, muscle_group")
    .or(`gym_id.is.null,gym_id.eq.${gym.id}`)
    .order("muscle_group")
    .order("name");
  const ref = wb.addWorksheet("Ejercicios de la biblioteca");
  ref.columns = [
    { header: "Ejercicio", key: "name", width: 40 },
    { header: "Grupo", key: "group", width: 18 },
  ];
  ref.getRow(1).font = { bold: true };
  ref.addRows(
    (exercises ?? []).map((e) => ({ name: e.name, group: e.muscle_group })),
  );
  const sheet = wb.getWorksheet("Rutina");
  if (sheet)
    sheet.getCell("I1").value =
      "Escribí el ejercicio igual que en la hoja de biblioteca para que el socio vea las fotos.";
  return xlsxResponse(wb, "plantilla-rutina.xlsx");
}
