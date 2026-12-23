"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { addStaff } from "./actions";

export function StaffForm() {
  const [state, action] = useActionState<FormState, FormData>(addStaff, {});
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid max-w-md gap-4">
      <Field label="Nombre" name="fullName" error={err.fullName}>
        <Input
          id="fullName"
          name="fullName"
          required
          aria-invalid={!!err.fullName}
        />
      </Field>
      <Field label="Email" name="email" error={err.email}>
        <Input
          id="email"
          name="email"
          type="email"
          required
          aria-invalid={!!err.email}
        />
      </Field>
      <Field
        label="Contraseña inicial"
        name="password"
        error={err.password}
        hint="Pasásela por privado. Mínimo 8 caracteres."
      >
        <Input
          id="password"
          name="password"
          type="text"
          required
          minLength={8}
          aria-invalid={!!err.password}
        />
      </Field>
      <Field label="Rol" name="role" error={err.role}>
        <select
          id="role"
          name="role"
          defaultValue="trainer"
          className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
        >
          <option value="trainer">Entrenador</option>
          <option value="reception">
            Recepción (ingresos, altas y cobros)
          </option>
          <option value="owner">Dueño (acceso total)</option>
        </select>
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
      <div>
        <SubmitButton pendingText="Creando…">Agregar</SubmitButton>
      </div>
    </form>
  );
}
