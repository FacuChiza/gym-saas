"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { updatePassword } from "../(auth)/actions";

export function NewPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(
    updatePassword,
    {},
  );
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4">
      <Field
        label="Contraseña nueva"
        name="password"
        error={err.password}
        hint="Mínimo 8 caracteres"
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>
      <Field label="Repetila" name="confirm" error={err.confirm}>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
        />
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      <SubmitButton>Guardar y entrar</SubmitButton>
    </form>
  );
}
