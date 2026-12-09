"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Button, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { type LoginState, login, resendConfirmation } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<LoginState, FormData>(login, {});
  const [resend, setResend] = useState<FormState>({});
  const [resending, startResend] = useTransition();
  const unconfirmed = state.unconfirmedEmail;

  return (
    <form action={action} className="grid gap-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Field label="Email" name="email">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </Field>
      <Field label="Contraseña" name="password">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {unconfirmed && !resend.ok ? (
        <Button
          type="button"
          variant="secondary"
          disabled={resending}
          onClick={() =>
            startResend(async () =>
              setResend(await resendConfirmation(unconfirmed)),
            )
          }
        >
          {resending ? "Reenviando…" : "Reenviar mail de confirmación"}
        </Button>
      ) : null}
      {resend.ok ? <Alert tone="success">{resend.ok}</Alert> : null}
      {resend.error ? <Alert tone="error">{resend.error}</Alert> : null}
      <SubmitButton pendingText="Ingresando…">Ingresar</SubmitButton>
      <Link
        href="/recuperar"
        className="text-center text-sm text-muted underline"
      >
        Me olvidé la contraseña
      </Link>
    </form>
  );
}
