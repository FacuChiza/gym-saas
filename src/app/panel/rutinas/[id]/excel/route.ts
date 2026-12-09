import { getSession } from "@/lib/auth";
import { buildWorkbook, xlsxResponse } from "@/lib/excel";
import { getRoutine, ROUTINE_COLUMNS } from "@/lib/routines";

/** Descarga la rutina en Excel. RLS decide: staff del gym o el socio que la tiene asignada. */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/panel/rutinas/[id]/excel">,
) {
  const { id } = await ctx.params;
  const session = await getSession();
  const routine = await getRoutine(id);
  if (!routine) return new Response("No encontrada", { status: 404 });
  const { wb, ws } = await buildWorkbook(
    "Rutina",
    ROUTINE_COLUMNS,
    routine.items.map((i) => ({
      day: i.day,
      exercise: i.exerciseName,
      sets: i.sets ?? "",
      reps: i.reps ?? "",
      load: i.load ?? "",
      rest: i.rest ?? "",
      notes: i.notes ?? "",
    })),
    session.gym.brandColor,
  );
  ws.getColumn(1).alignment = { horizontal: "center" };
  const slug = routine.name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return xlsxResponse(wb, `rutina-${slug || "gym"}.xlsx`);
}
