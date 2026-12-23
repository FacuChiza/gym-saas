import "server-only";
import { createClient } from "@/lib/supabase/server";

export type LogEntry = {
  id: string;
  exerciseName: string;
  exerciseId: string | null;
  loggedOn: string;
  weight: number | null;
  reps: number | null;
  sets: number | null;
};

export function logLabel(l: Pick<LogEntry, "weight" | "reps">) {
  return [
    l.weight !== null ? `${String(l.weight).replace(".", ",")} kg` : null,
    l.reps !== null ? `${l.reps} reps` : null,
  ]
    .filter(Boolean)
    .join(" × ");
}

export async function loadLogs(memberId: string, limit = 500) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("workout_logs")
    .select("id, exercise_name, exercise_id, logged_on, weight, reps, sets")
    .eq("member_id", memberId)
    .order("logged_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map(
    (l): LogEntry => ({
      id: l.id,
      exerciseName: l.exercise_name,
      exerciseId: l.exercise_id,
      loggedOn: l.logged_on,
      weight: l.weight === null ? null : Number(l.weight),
      reps: l.reps,
      sets: l.sets,
    }),
  );
}

/** Agrupa por ejercicio, del más reciente al más viejo. */
export function byExercise(logs: LogEntry[]) {
  const map = new Map<string, LogEntry[]>();
  for (const l of logs) {
    const key = l.exerciseName.toLowerCase();
    map.set(key, [...(map.get(key) ?? []), l]);
  }
  return [...map.values()];
}
