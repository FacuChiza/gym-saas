"use server";

import { redirect } from "next/navigation";
import type { z } from "zod";
import { requireRole } from "@/lib/auth";
import { readSheet } from "@/lib/excel";
import type { FormState } from "@/lib/form";
import { normalizeName } from "@/lib/routines";
import { createClient } from "@/lib/supabase/server";
import {
  routineItemSchema,
  routineMetaSchema,
} from "@/lib/validations/routine";

const HEADERS = {
  day: ["dia", "day", "jornada"],
  exercise: ["ejercicio", "ejercicios", "nombre"],
  sets: ["series", "serie", "sets"],
  reps: ["reps", "repeticiones", "rep"],
  load: ["carga", "peso", "kg"],
  rest: ["descanso", "pausa", "rest"],
  notes: ["notas", "nota", "observaciones", "obs"],
} as const;

const WEEKDAYS = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

function pick(
  row: Record<string, string | Date | null>,
  keys: readonly string[],
) {
  for (const k of keys) {
    const v = row[k];
    if (v !== undefined && v !== null)
      return v instanceof Date
        ? v.toISOString().slice(0, 10)
        : String(v).trim();
  }
  return "";
}

function parseDay(raw: string): number | null {
  const n = raw.match(/\d+/);
  if (n) return Number(n[0]);
  const w = WEEKDAYS.indexOf(normalizeName(raw));
  return w >= 0 ? w + 1 : null;
}

export async function importRoutine(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("owner", "trainer");
  const file = formData.get("file");
  const meta = routineMetaSchema.safeParse({
    name: formData.get("name"),
    goal: formData.get("goal"),
  });
  if (!meta.success)
    return {
      fieldErrors: { name: meta.error.issues[0]?.message ?? "Poné un nombre" },
    };
  if (!(file instanceof File) || file.size === 0)
    return { error: "Elegí un archivo .xlsx o .csv" };
  if (file.size > 2_000_000)
    return { error: "El archivo es muy grande (máximo 2 MB)." };

  let rows: Awaited<ReturnType<typeof readSheet>>;
  try {
    rows = await readSheet(file);
  } catch {
    return {
      error: "No pudimos leer el archivo. Usá la plantilla en formato .xlsx.",
    };
  }
  if (rows.length === 0) return { error: "La planilla está vacía." };
  if (!rows.some((r) => pick(r, HEADERS.exercise)))
    return { error: "No encontramos la columna Ejercicio." };

  const supabase = await createClient();
  const { data: library } = await supabase
    .from("exercises")
    .select("id, name")
    .or(`gym_id.is.null,gym_id.eq.${session.gym.id}`);
  const byName = new Map(
    (library ?? []).map((e) => [normalizeName(e.name), e]),
  );

  const items: z.output<typeof routineItemSchema>[] = [];
  const problems: string[] = [];
  let lastDay = 1;
  rows.forEach((row, idx) => {
    const exercise = pick(row, HEADERS.exercise);
    if (!exercise) return;
    const rawDay = pick(row, HEADERS.day);
    const day = rawDay ? parseDay(rawDay) : lastDay;
    if (!day || day < 1 || day > 7) {
      problems.push(`Fila ${idx + 2}: el día tiene que ser de 1 a 7`);
      return;
    }
    lastDay = day;
    const match = byName.get(normalizeName(exercise));
    const parsed = routineItemSchema.safeParse({
      day,
      exerciseId: match?.id ?? null,
      exerciseName: match?.name ?? exercise,
      sets: pick(row, HEADERS.sets),
      reps: pick(row, HEADERS.reps),
      load: pick(row, HEADERS.load),
      rest: pick(row, HEADERS.rest),
      notes: pick(row, HEADERS.notes),
    });
    if (parsed.success) items.push(parsed.data);
    else problems.push(`Fila ${idx + 2}: ${parsed.error.issues[0]?.message}`);
  });
  if (problems.length) return { error: problems.slice(0, 5).join(". ") };
  if (items.length === 0)
    return { error: "No encontramos ejercicios en la planilla." };
  if (items.length > 200) return { error: "Máximo 200 ejercicios por rutina." };

  const { data: routine, error } = await supabase
    .from("routines")
    .insert({
      gym_id: session.gym.id,
      name: meta.data.name,
      goal: meta.data.goal,
      created_by: session.userId,
    })
    .select("id")
    .single();
  if (error || !routine) return { error: "No se pudo crear la rutina." };

  const position = new Map<number, number>();
  const { error: itemsErr } = await supabase.from("routine_items").insert(
    items
      .sort((a, b) => a.day - b.day)
      .map((it) => {
        const pos = position.get(it.day) ?? 0;
        position.set(it.day, pos + 1);
        return {
          routine_id: routine.id,
          gym_id: session.gym.id,
          day: it.day,
          position: pos,
          exercise_id: it.exerciseId,
          exercise_name: it.exerciseName,
          sets: it.sets,
          reps: it.reps,
          load: it.load,
          rest: it.rest,
          notes: it.notes,
        };
      }),
  );
  if (itemsErr) {
    await supabase.from("routines").delete().eq("id", routine.id);
    return { error: "No se pudieron guardar los ejercicios." };
  }
  redirect(`/panel/rutinas/${routine.id}`);
}
