"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { brandingSchema } from "@/lib/validations/gym";

const LOGO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

export async function updateBranding(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner");

  const parsed = brandingSchema.safeParse({
    name: formData.get("name"),
    brandColor: formData.get("brandColor"),
    whatsappPhone: formData.get("whatsappPhone") ?? "",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  let logoUrl: string | undefined;

  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    const ext = LOGO_TYPES[logo.type];
    if (!ext) return { fieldErrors: { logo: "Usá PNG, JPG o WEBP" } };
    if (logo.size > LOGO_MAX_BYTES)
      return { fieldErrors: { logo: "Máximo 2 MB" } };

    const path = `${gym.id}/logo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("gym-assets")
      .upload(path, logo, { contentType: logo.type, upsert: true });
    if (error) return { error: "No pudimos subir el logo" };
    logoUrl = supabase.storage.from("gym-assets").getPublicUrl(path)
      .data.publicUrl;
  }

  const { error } = await supabase
    .from("gyms")
    .update({
      name: parsed.data.name,
      brand_color: parsed.data.brandColor,
      whatsapp_phone: parsed.data.whatsappPhone || null,
      ...(logoUrl ? { logo_url: logoUrl } : {}),
    })
    .eq("id", gym.id);
  if (error) return { error: "No pudimos guardar los cambios" };

  revalidatePath("/panel", "layout");
  return { ok: "Cambios guardados" };
}

/** Genera un link de kiosco nuevo: el anterior deja de funcionar. */
export async function rotateKioskToken() {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  await supabase
    .from("gyms")
    .update({ kiosk_token: crypto.randomUUID() })
    .eq("id", gym.id);
  revalidatePath("/panel/ajustes");
}
