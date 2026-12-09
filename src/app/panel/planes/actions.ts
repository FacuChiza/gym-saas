"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { planSchema } from "@/lib/validations/member";

export async function savePlan(
  planId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner");
  const parsed = planSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    durationDays: formData.get("durationDays") ?? 30,
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const row = {
    name: parsed.data.name,
    price: parsed.data.price,
    duration_days: parsed.data.durationDays,
  };
  const { error } = planId
    ? await supabase
        .from("plans")
        .update(row)
        .eq("id", planId)
        .eq("gym_id", gym.id)
    : await supabase.from("plans").insert({ ...row, gym_id: gym.id });
  if (error) return { error: "No pudimos guardar el plan" };
  revalidatePath("/panel/planes");
  return { ok: planId ? "Plan actualizado" : "Plan creado" };
}

export async function togglePlan(planId: string, active: boolean) {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  await supabase
    .from("plans")
    .update({ active })
    .eq("id", planId)
    .eq("gym_id", gym.id);
  revalidatePath("/panel/planes");
}
