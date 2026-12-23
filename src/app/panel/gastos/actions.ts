"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { expenseSchema } from "@/lib/validations/member";

export async function addExpense(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner");
  const parsed = expenseSchema.safeParse({
    category: formData.get("category"),
    description: formData.get("description") ?? "",
    amount: formData.get("amount"),
    spentAt: formData.get("spentAt"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").insert({
    gym_id: gym.id,
    category: parsed.data.category,
    description: parsed.data.description,
    amount: parsed.data.amount,
    spent_at: parsed.data.spentAt,
  });
  if (error) return { error: "No pudimos guardar el gasto" };
  revalidatePath("/panel/gastos");
  return { ok: "Gasto guardado" };
}

export async function deleteExpense(expenseId: string) {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId)
    .eq("gym_id", gym.id);
  revalidatePath("/panel/gastos");
}
