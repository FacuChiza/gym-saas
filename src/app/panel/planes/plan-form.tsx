"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { savePlan } from "./actions";

export function PlanForm({
  plan,
}: {
  plan?: { id: string; name: string; price: number; duration_days: number };
}) {
  const [state, action] = useActionState<FormState, FormData>(
    savePlan.bind(null, plan?.id ?? null),
    {},
  );
  const err = state.fieldErrors ?? {};
  const p = plan?.id ?? "nuevo";
  return (
    <form
      action={action}
      className="grid items-end gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]"
    >
      <Field label="Nombre" name={`name-${p}`} error={err.name}>
        <Input
          id={`name-${p}`}
          name="name"
          defaultValue={plan?.name}
          required
          placeholder="Ej: Pase libre"
        />
      </Field>
      <Field label="Precio" name={`price-${p}`} error={err.price}>
        <Input
          id={`price-${p}`}
          name="price"
          inputMode="numeric"
          defaultValue={plan?.price}
          required
        />
      </Field>
      <Field label="Días" name={`days-${p}`} error={err.durationDays}>
        <Input
          id={`days-${p}`}
          name="durationDays"
          inputMode="numeric"
          defaultValue={plan?.duration_days ?? 30}
        />
      </Field>
      <SubmitButton>{plan ? "Guardar" : "Crear"}</SubmitButton>
      {state.error ? (
        <div className="sm:col-span-4">
          <Alert tone="error">{state.error}</Alert>
        </div>
      ) : null}
      {state.ok ? (
        <div className="sm:col-span-4">
          <Alert tone="success">{state.ok}</Alert>
        </div>
      ) : null}
    </form>
  );
}
