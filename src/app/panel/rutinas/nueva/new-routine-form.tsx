"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { createRoutine } from "../actions";

export function NewRoutineForm() {
  const [state, action] = useActionState<FormState, FormData>(
    createRoutine,
    {},
  );
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      <Field label="Nombre" name="name" error={err.name}>
        <Input id="name" name="name" required placeholder="Ej: Fuerza 3 días" />
      </Field>
      <Field label="Objetivo (opcional)" name="goal" error={err.goal}>
        <Input
          id="goal"
          name="goal"
          placeholder="Ej: Hipertrofia, principiantes"
        />
      </Field>
      <SubmitButton pendingText="Creando...">
        Crear y cargar ejercicios
      </SubmitButton>
    </form>
  );
}
