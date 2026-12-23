"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import { LEVELS, MUSCLE_GROUPS } from "@/lib/exercises";
import type { FormState } from "@/lib/form";
import { saveExercise } from "./actions";

type Values = {
  name: string;
  muscleGroup: string;
  equipment: string | null;
  level: string | null;
  instructions: string | null;
  videoUrl: string | null;
  hasImages: boolean;
};

const select = "h-10 rounded-ui border border-border bg-surface px-3 text-sm";

export function ExerciseForm({
  exerciseId,
  values,
}: {
  exerciseId?: string;
  values?: Values;
}) {
  const [state, action] = useActionState<FormState, FormData>(
    saveExercise.bind(null, exerciseId ?? null),
    {},
  );
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre" name="name" error={err.name}>
        <Input
          id="name"
          name="name"
          defaultValue={values?.name}
          placeholder="Ej: Sentadilla búlgara con mancuernas"
          required
        />
      </Field>
      <Field label="Grupo muscular" name="muscleGroup" error={err.muscleGroup}>
        <select
          id="muscleGroup"
          name="muscleGroup"
          defaultValue={values?.muscleGroup ?? MUSCLE_GROUPS[0]}
          className={select}
        >
          {MUSCLE_GROUPS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </Field>
      <Field label="Equipo (opcional)" name="equipment">
        <Input
          id="equipment"
          name="equipment"
          defaultValue={values?.equipment ?? ""}
          placeholder="Ej: Mancuernas"
        />
      </Field>
      <Field label="Nivel (opcional)" name="level">
        <select
          id="level"
          name="level"
          defaultValue={values?.level ?? ""}
          className={select}
        >
          <option value="">Sin indicar</option>
          {LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <Field
          label="Cómo se hace"
          name="instructions"
          error={err.instructions}
        >
          <textarea
            id="instructions"
            name="instructions"
            rows={4}
            defaultValue={values?.instructions ?? ""}
            className="w-full rounded-ui border border-border bg-surface px-3 py-2 text-sm"
          />
        </Field>
      </div>
      <Field
        label="Fotos (hasta 2)"
        name="photos"
        error={err.photos}
        hint={
          values?.hasImages
            ? "Si subís nuevas, reemplazan a las actuales."
            : "Inicio y final del movimiento. PNG, JPG o WEBP."
        }
      >
        <input
          id="photos"
          name="photos"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="text-sm"
        />
      </Field>
      <Field
        label="Video (opcional)"
        name="videoUrl"
        error={err.videoUrl}
        hint="Link de YouTube: se ve dentro de la app."
      >
        <Input
          id="videoUrl"
          name="videoUrl"
          type="url"
          defaultValue={values?.videoUrl ?? ""}
          placeholder="https://youtu.be/…"
        />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        <div>
          <SubmitButton pendingText="Guardando…">
            {exerciseId ? "Guardar cambios" : "Crear ejercicio"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
