"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { normalizeName } from "@/lib/routines";
import { createClient } from "@/lib/supabase/server";
import { exerciseSchema } from "@/lib/validations/routine";

const PHOTO_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const PHOTO_MAX_BYTES = 1.5 * 1024 * 1024;

function slugOf(name: string) {
  return `${normalizeName(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50)}-${Date.now().toString(36)}`;
}

/** Crea o edita un ejercicio propio del gym. Hasta 2 fotos (se alternan como el catálogo). */
export async function saveExercise(
  exerciseId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner", "trainer");
  const parsed = exerciseSchema.safeParse({
    name: formData.get("name"),
    muscleGroup: formData.get("muscleGroup"),
    equipment: formData.get("equipment") ?? "",
    level: formData.get("level") ?? "",
    instructions: formData.get("instructions") ?? "",
    videoUrl: formData.get("videoUrl") ?? "",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const photos = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > 2) return { fieldErrors: { photos: "Máximo 2 fotos" } };
  for (const f of photos) {
    if (!PHOTO_TYPES[f.type])
      return { fieldErrors: { photos: "Usá PNG, JPG o WEBP" } };
    if (f.size > PHOTO_MAX_BYTES)
      return { fieldErrors: { photos: "Cada foto, máximo 1,5 MB" } };
  }

  const supabase = await createClient();
  const urls: string[] = [];
  for (const f of photos) {
    const path = `${gym.id}/ejercicios/${crypto.randomUUID()}.${PHOTO_TYPES[f.type]}`;
    const { error } = await supabase.storage
      .from("gym-assets")
      .upload(path, f, { contentType: f.type });
    if (error) return { error: "No pudimos subir las fotos" };
    urls.push(
      supabase.storage.from("gym-assets").getPublicUrl(path).data.publicUrl,
    );
  }

  const row = {
    name: parsed.data.name,
    muscle_group: parsed.data.muscleGroup,
    equipment: parsed.data.equipment,
    level: parsed.data.level,
    instructions: parsed.data.instructions,
    video_url: parsed.data.videoUrl,
    ...(urls.length ? { images: urls } : {}),
  };
  const { data, error } = exerciseId
    ? await supabase
        .from("exercises")
        .update(row)
        .eq("id", exerciseId)
        .eq("gym_id", gym.id)
        .select("id")
        .single()
    : await supabase
        .from("exercises")
        .insert({ ...row, gym_id: gym.id, slug: slugOf(parsed.data.name) })
        .select("id")
        .single();
  if (error || !data) return { error: "No pudimos guardar el ejercicio" };
  revalidatePath("/panel/ejercicios");
  redirect(`/panel/ejercicios/${data.id}`);
}

export async function deleteExercise(exerciseId: string) {
  const { gym } = await requireRole("owner", "trainer");
  const supabase = await createClient();
  await supabase
    .from("exercises")
    .delete()
    .eq("id", exerciseId)
    .eq("gym_id", gym.id);
  revalidatePath("/panel/ejercicios");
  redirect("/panel/ejercicios");
}
