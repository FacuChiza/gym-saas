"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { staffSchema } from "@/lib/validations/gym";

export async function addStaff(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner");

  const parsed = staffSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  });
  if (error || !data.user) {
    return {
      error:
        error?.code === "email_exists"
          ? "Ya existe un usuario con ese email"
          : "No pudimos crear el usuario",
    };
  }

  const supabase = await createClient();
  const { error: memberError } = await supabase
    .from("gym_memberships")
    .insert({ gym_id: gym.id, user_id: data.user.id, role: parsed.data.role });
  if (memberError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "No pudimos sumarlo al gimnasio" };
  }

  revalidatePath("/panel/equipo");
  return {
    ok: `${parsed.data.fullName} ya puede ingresar con su email y la contraseña que cargaste.`,
  };
}
