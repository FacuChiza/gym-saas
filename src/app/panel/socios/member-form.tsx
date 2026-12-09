"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { formatMoney } from "@/lib/format";

type Plan = { id: string; name: string; price: number };
type Values = {
  fullName: string;
  dni: string | null;
  phone: string | null;
  email: string | null;
  planId: string | null;
  notes: string | null;
  accessCode?: string | null;
};

export function MemberForm({
  action,
  plans,
  values,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  plans: Plan[];
  values?: Values;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  const err = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Nombre y apellido" name="fullName" error={err.fullName}>
          <Input
            id="fullName"
            name="fullName"
            required
            defaultValue={values?.fullName}
            aria-invalid={!!err.fullName}
          />
        </Field>
      </div>
      <Field label="DNI" name="dni" error={err.dni}>
        <Input
          id="dni"
          name="dni"
          inputMode="numeric"
          defaultValue={values?.dni ?? ""}
          aria-invalid={!!err.dni}
        />
      </Field>
      <Field
        label="Celular (WhatsApp)"
        name="phone"
        error={err.phone}
        hint="Con código de país: 5493511234567"
      >
        <Input
          id="phone"
          name="phone"
          inputMode="tel"
          defaultValue={values?.phone ?? ""}
          aria-invalid={!!err.phone}
        />
      </Field>
      <Field
        label="Email"
        name="email"
        error={err.email}
        hint="Necesario para darle acceso a la app"
      >
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={values?.email ?? ""}
          aria-invalid={!!err.email}
        />
      </Field>
      <Field label="Plan" name="planId" error={err.planId}>
        <select
          id="planId"
          name="planId"
          defaultValue={values?.planId ?? ""}
          className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
        >
          <option value="">Sin plan</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {formatMoney(p.price)}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Llavero o tarjeta (opcional)"
        name="accessCode"
        error={state.fieldErrors?.accessCode}
        hint="Hacé clic acá y apoyá el llavero en el lector USB."
      >
        <Input
          id="accessCode"
          name="accessCode"
          defaultValue={values?.accessCode ?? ""}
          autoComplete="off"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Notas" name="notes">
          <textarea
            id="notes"
            name="notes"
            rows={2}
            defaultValue={values?.notes ?? ""}
            className="w-full rounded-ui border border-border bg-surface px-3 py-2 text-sm"
            placeholder="Lesiones, objetivos, lo que sirva"
          />
        </Field>
      </div>
      <div className="grid gap-3 sm:col-span-2">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
        <div>
          <SubmitButton>{submitLabel}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
