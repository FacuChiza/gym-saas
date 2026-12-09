"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { createGymSchema } from "@/lib/validations/gym";

export async function createGym(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const parsed = createGymSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_gym", {
    p_name: parsed.data.name,
    p_slug: parsed.data.slug,
  });
  if (error) {
    if (error.code === "23505")
      return { fieldErrors: { slug: "Esa dirección ya está en uso" } };
    return { error: "No pudimos crear el gimnasio. Probá de nuevo." };
  }
  redirect("/panel");
}
