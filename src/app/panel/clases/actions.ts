"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession, requireRole } from "@/lib/auth";
import { bookingError } from "@/lib/classes";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { classSchema } from "@/lib/validations/member";

export async function createClass(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner", "trainer");
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    coach: formData.get("coach") ?? "",
    weekday: formData.get("weekday"),
    startTime: formData.get("startTime"),
    durationMin: formData.get("durationMin"),
    capacity: formData.get("capacity"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("gym_classes").insert({
    gym_id: gym.id,
    name: parsed.data.name,
    coach: parsed.data.coach,
    weekday: parsed.data.weekday,
    start_time: parsed.data.startTime,
    duration_min: parsed.data.durationMin,
    capacity: parsed.data.capacity,
  });
  if (error) return { error: "No pudimos crear la clase" };
  revalidatePath("/panel/clases");
  return { ok: "Clase creada" };
}

export async function toggleClass(classId: string, active: boolean) {
  const { gym } = await requireRole("owner", "trainer");
  const supabase = await createClient();
  await supabase
    .from("gym_classes")
    .update({ active })
    .eq("id", classId)
    .eq("gym_id", gym.id);
  revalidatePath("/panel/clases");
}

const bookSchema = z.object({
  classId: z.uuid(),
  date: z.iso.date(),
  memberId: z.uuid().optional(),
});

export async function bookClass(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await getSession();
  const parsed = bookSchema.safeParse({
    classId: formData.get("classId"),
    date: formData.get("date"),
    memberId: formData.get("memberId") || undefined,
  });
  if (!parsed.success) return { error: "Elegí un socio" };
  if (parsed.data.memberId && session.realRole === "member")
    return { error: "No tenés permiso" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("book_class", {
    p_class_id: parsed.data.classId,
    p_date: parsed.data.date,
    ...(parsed.data.memberId ? { p_member_id: parsed.data.memberId } : {}),
  });
  if (error) return { error: bookingError(error.message, error.hint) };
  revalidatePath("/panel/clases");
  return { ok: "Lugar reservado" };
}

export async function cancelBooking(bookingId: string) {
  await getSession();
  const supabase = await createClient();
  await supabase.from("class_bookings").delete().eq("id", bookingId);
  revalidatePath("/panel/clases");
}
