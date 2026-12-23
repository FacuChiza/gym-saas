import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteExercise } from "../../actions";
import { ExerciseForm } from "../../exercise-form";

export const metadata: Metadata = { title: "Editar ejercicio" };

export default async function EditExercisePage({
  params,
}: PageProps<"/panel/ejercicios/[id]/editar">) {
  const { gym } = await requireRole("owner", "trainer");
  const { id } = await params;
  const supabase = await createClient();
  const { data: e } = await supabase
    .from("exercises")
    .select(
      "id, name, muscle_group, equipment, level, instructions, images, video_url",
    )
    .eq("id", id)
    .eq("gym_id", gym.id)
    .maybeSingle();
  if (!e) notFound();
  return (
    <div className="grid gap-5">
      <div>
        <Link
          href={`/panel/ejercicios/${e.id}`}
          className="text-sm text-muted hover:text-fg"
        >
          ← {e.name}
        </Link>
        <h1 className="text-2xl font-semibold">Editar ejercicio</h1>
      </div>
      <Card>
        <ExerciseForm
          exerciseId={e.id}
          values={{
            name: e.name,
            muscleGroup: e.muscle_group,
            equipment: e.equipment,
            level: e.level,
            instructions: e.instructions,
            videoUrl: e.video_url,
            hasImages: e.images.length > 0,
          }}
        />
        <form
          action={deleteExercise.bind(null, e.id)}
          className="mt-6 border-t border-border pt-4"
        >
          <ConfirmButton
            label="Borrar ejercicio"
            confirmLabel="Sí, borrar"
            warning="Las rutinas que lo usan conservan el nombre, pero pierden las fotos."
          />
        </form>
      </Card>
    </div>
  );
}
