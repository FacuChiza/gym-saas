"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { requestPasswordReset } from "../actions";

export function RecoverForm() {
  const [state, action] = useActionState<FormState, FormData>(
    requestPasswordReset,
    {},
  );
  if (state.ok) return <Alert tone="success">{state.ok}</Alert>;
  return (
    <form action={action} className="grid gap-4">
      <Field label="Email" name="email" error={state.fieldErrors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </Field>
      <SubmitButton pendingText="Enviando…">Mandarme el link</SubmitButton>
    </form>
  );
}
