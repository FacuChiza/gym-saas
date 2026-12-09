"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import {
  routineMetaSchema,
  routineSaveSchema,
} from "@/lib/validations/routine";

export async function createRoutine(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireRole("owner", "trainer");
  const parsed = routineMetaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("routines")
    .insert({
      gym_id: session.gym.id,
      name: parsed.data.name,
      goal: parsed.data.goal,
      created_by: session.userId,
    })
    .select("id")
    .single();
  if (error) return { error: "No se pudo crear la rutina." };
  redirect(`/panel/rutinas/${data.id}`);
}

/** Guarda nombre, objetivo y la lista completa de ejercicios (reemplaza la anterior). */
export async function saveRoutine(
  routineId: string,
  payload: unknown,
): Promise<FormState> {
  const session = await requireRole("owner", "trainer");
  const parsed = routineSaveSchema.safeParse(payload);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  const r = parsed.data;
  const supabase = await createClient();
  const { error: upErr } = await supabase
    .from("routines")
    .update({
      name: r.name,
      goal: r.goal,
      notes: r.notes,
      updated_at: new Date().toISOString(),
    })
    .eq("id", routineId)
    .eq("gym_id", session.gym.id);
  if (upErr) return { error: "No se pudo guardar." };

  const { error: delErr } = await supabase
    .from("routine_items")
    .delete()
    .eq("routine_id", routineId);
  if (delErr) return { error: "No se pudo guardar." };
  if (r.items.length > 0) {
    const position = new Map<number, number>();
    const rows = r.items.map((it) => {
      const pos = position.get(it.day) ?? 0;
      position.set(it.day, pos + 1);
      return {
        routine_id: routineId,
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
    });
    const { error } = await supabase.from("routine_items").insert(rows);
    if (error)
      return {
        error: "Se guardó el nombre pero no los ejercicios. Probá de nuevo.",
      };
  }
  revalidatePath(`/panel/rutinas/${routineId}`);
  revalidatePath("/panel/rutinas");
  return { ok: "Rutina guardada" };
}

export async function duplicateRoutine(routineId: string) {
  const session = await requireRole("owner", "trainer");
  const supabase = await createClient();
  const { data: src } = await supabase
    .from("routines")
    .select("name, goal, notes")
    .eq("id", routineId)
    .single();
  if (!src) return;
  const { data: copy } = await supabase
    .from("routines")
    .insert({
      gym_id: session.gym.id,
      name: `${src.name} (copia)`.slice(0, 120),
      goal: src.goal,
      notes: src.notes,
      created_by: session.userId,
    })
    .select("id")
    .single();
  if (!copy) return;
  const { data: items } = await supabase
    .from("routine_items")
    .select(
      "day, position, exercise_id, exercise_name, sets, reps, load, rest, notes",
    )
    .eq("routine_id", routineId);
  if (items?.length) {
    await supabase.from("routine_items").insert(
      items.map((i) => ({
        ...i,
        routine_id: copy.id,
        gym_id: session.gym.id,
      })),
    );
  }
  redirect(`/panel/rutinas/${copy.id}`);
}

export async function archiveRoutine(routineId: string) {
  const session = await requireRole("owner", "trainer");
  const supabase = await createClient();
  await supabase
    .from("routine_assignments")
    .delete()
    .eq("routine_id", routineId);
  await supabase
    .from("routines")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", routineId)
    .eq("gym_id", session.gym.id);
  revalidatePath("/panel/rutinas");
  redirect("/panel/rutinas");
}

/** Asigna la rutina a los socios elegidos. Un socio tiene una sola rutina: si tenía otra, se reemplaza. */
export async function assignRoutine(
  routineId: string,
  memberIds: string[],
): Promise<FormState> {
  const session = await requireRole("owner", "trainer");
  const supabase = await createClient();
  const { error: delErr } = await supabase
    .from("routine_assignments")
    .delete()
    .eq("routine_id", routineId)
    .not(
      "member_id",
      "in",
      `(${memberIds.length ? memberIds.join(",") : "00000000-0000-0000-0000-000000000000"})`,
    );
  if (delErr) return { error: "No se pudo actualizar la asignación." };
  if (memberIds.length) {
    const { error } = await supabase.from("routine_assignments").upsert(
      memberIds.map((member_id) => ({
        gym_id: session.gym.id,
        routine_id: routineId,
        member_id,
        assigned_by: session.userId,
        assigned_at: new Date().toISOString(),
      })),
      { onConflict: "member_id" },
    );
    if (error) return { error: "No se pudo asignar." };
  }
  revalidatePath(`/panel/rutinas/${routineId}`);
  revalidatePath("/panel/rutinas");
  return {
    ok:
      memberIds.length === 1
        ? "Asignada a 1 socio"
        : `Asignada a ${memberIds.length} socios`,
  };
}

/** Desde la ficha del socio: elegir su rutina (o ninguna). */
export async function setMemberRoutine(memberId: string, formData: FormData) {
  const session = await requireRole("owner", "trainer");
  const routineId = String(formData.get("routineId") ?? "");
  const supabase = await createClient();
  if (!routineId) {
    await supabase
      .from("routine_assignments")
      .delete()
      .eq("member_id", memberId);
  } else {
    await supabase.from("routine_assignments").upsert(
      {
        gym_id: session.gym.id,
        routine_id: routineId,
        member_id: memberId,
        assigned_by: session.userId,
        assigned_at: new Date().toISOString(),
      },
      { onConflict: "member_id" },
    );
  }
  revalidatePath(`/panel/socios/${memberId}`);
}
