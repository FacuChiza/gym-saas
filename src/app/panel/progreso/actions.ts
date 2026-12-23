"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { todayAR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { workoutLogSchema } from "@/lib/validations/member";

export async function logWorkout(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  if (session.realRole !== "member")
    return { error: "Solo el socio puede anotar sus cargas" };
  const parsed = workoutLogSchema.safeParse({
    exerciseId: formData.get("exerciseId") ?? "",
    exerciseName: formData.get("exerciseName"),
    weight: formData.get("weight") ?? "",
    reps: formData.get("reps") ?? "",
    sets: formData.get("sets") ?? "",
  });
  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { error: fe.weight ?? fe.reps ?? fe.sets ?? "Revisá los datos" };
  }
  const supabase = await createClient();
  const { data: member } = await supabase
    .from("members")
    .select("id")
    .eq("gym_id", session.gym.id)
    .eq("user_id", session.userId)
    .maybeSingle();
  if (!member) return { error: "No encontramos tu ficha de socio" };
  const { error } = await supabase.from("workout_logs").insert({
    gym_id: session.gym.id,
    member_id: member.id,
    exercise_id: parsed.data.exerciseId,
    exercise_name: parsed.data.exerciseName,
    weight: parsed.data.weight,
    reps: parsed.data.reps,
    sets: parsed.data.sets,
    logged_on: todayAR(),
  });
  if (error) return { error: "No pudimos guardarlo" };
  revalidatePath("/panel/rutina");
  revalidatePath("/panel/progreso");
  return { ok: "Anotado" };
}

export async function deleteWorkoutLog(logId: string) {
  await getSession();
  const supabase = await createClient();
  await supabase.from("workout_logs").delete().eq("id", logId);
  revalidatePath("/panel/progreso");
}
