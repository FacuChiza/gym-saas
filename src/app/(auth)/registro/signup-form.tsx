"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { signup } from "../actions";

export function SignupForm() {
  const [state, action] = useActionState<FormState, FormData>(signup, {});
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      <Field label="Tu nombre" name="fullName" error={err.fullName}>
        <Input
          id="fullName"
          name="fullName"
          autoComplete="name"
          required
          aria-invalid={!!err.fullName}
        />
      </Field>
      <Field label="Email" name="email" error={err.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!err.email}
        />
      </Field>
      <Field
        label="Contraseña"
        name="password"
        error={err.password}
        hint="Mínimo 8 caracteres"
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={!!err.password}
        />
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
      <SubmitButton pendingText="Creando cuenta…">Crear cuenta</SubmitButton>
    </form>
  );
}
