import "server-only";
import { createClient } from "@/lib/supabase/server";

export type RoutineItem = {
  id: string;
  day: number;
  position: number;
  exerciseId: string | null;
  exerciseName: string;
  sets: string | null;
  reps: string | null;
  load: string | null;
  rest: string | null;
  notes: string | null;
  image: string | null;
};

export type RoutineDetail = {
  id: string;
  gymId: string;
  name: string;
  goal: string | null;
  notes: string | null;
  updatedAt: string;
  items: RoutineItem[];
};

export const dayLabel = (day: number) => `Día ${day}`;

/** Lee una rutina con sus ejercicios. Respeta RLS: el socio solo obtiene la que tiene asignada. */
export async function getRoutine(
  routineId: string,
): Promise<RoutineDetail | null> {
  const supabase = await createClient();
  const [{ data: routine }, { data: items }] = await Promise.all([
    supabase
      .from("routines")
      .select("id, gym_id, name, goal, notes, updated_at")
      .eq("id", routineId)
      .maybeSingle(),
    supabase
      .from("routine_items")
      .select(
        "id, day, position, exercise_id, exercise_name, sets, reps, load, rest, notes, exercises(images)",
      )
      .eq("routine_id", routineId)
      .order("day")
      .order("position"),
  ]);
  if (!routine) return null;
  return {
    id: routine.id,
    gymId: routine.gym_id,
    name: routine.name,
    goal: routine.goal,
    notes: routine.notes,
    updatedAt: routine.updated_at,
    items: (items ?? []).map((i) => ({
      id: i.id,
      day: i.day,
      position: i.position,
      exerciseId: i.exercise_id,
      exerciseName: i.exercise_name,
      sets: i.sets,
      reps: i.reps,
      load: i.load,
      rest: i.rest,
      notes: i.notes,
      image: i.exercises?.images?.[0] ?? null,
    })),
  };
}

export function groupByDay(items: RoutineItem[]) {
  const days = new Map<number, RoutineItem[]>();
  for (const it of items) days.set(it.day, [...(days.get(it.day) ?? []), it]);
  return [...days.entries()].sort((a, b) => a[0] - b[0]);
}

/** Rutina asignada a un socio (id de la rutina o null). */
export async function getAssignedRoutineId(memberId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("routine_assignments")
    .select("routine_id")
    .eq("member_id", memberId)
    .maybeSingle();
  return data?.routine_id ?? null;
}

export const ROUTINE_COLUMNS = [
  { header: "Día", key: "day", width: 8 },
  { header: "Ejercicio", key: "exercise", width: 34 },
  { header: "Series", key: "sets", width: 9 },
  { header: "Reps", key: "reps", width: 10 },
  { header: "Carga", key: "load", width: 12 },
  { header: "Descanso", key: "rest", width: 11 },
  { header: "Notas", key: "notes", width: 36 },
];

export function normalizeName(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
