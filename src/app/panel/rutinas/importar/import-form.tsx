"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { importRoutine } from "./actions";

export function ImportRoutineForm() {
  const [state, action] = useActionState<FormState, FormData>(
    importRoutine,
    {},
  );
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      <Field label="Nombre de la rutina" name="name" error={err.name}>
        <Input id="name" name="name" required placeholder="Ej: Fuerza 3 días" />
      </Field>
      <Field label="Objetivo (opcional)" name="goal">
        <Input id="goal" name="goal" />
      </Field>
      <Field
        label="Archivo"
        name="file"
        hint="Excel (.xlsx) o CSV con columnas Día, Ejercicio, Series, Reps, Carga, Descanso, Notas."
      >
        <Input
          id="file"
          name="file"
          type="file"
          required
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          className="pt-2"
        />
      </Field>
      <SubmitButton pendingText="Importando...">Importar</SubmitButton>
    </form>
  );
}
