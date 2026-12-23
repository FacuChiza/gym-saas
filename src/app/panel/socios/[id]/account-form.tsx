"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { addAccountEntry } from "../actions";

const KINDS = [
  ["charge", "Cargo", "Ej: matrícula, deuda, clase suelta"],
  ["discount", "Descuento", "Ej: bonificación por hermanos"],
  ["payment", "Pago a cuenta", "Ej: pagó una parte de la deuda"],
] as const;

export function AccountForm({
  memberId,
  today,
}: {
  memberId: string;
  today: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(
    addAccountEntry,
    {},
  );
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("charge");
  const err = state.fieldErrors ?? {};
  const hint = KINDS.find((k) => k[0] === kind)?.[2];

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="memberId" value={memberId} />
      <fieldset className="grid gap-1.5 sm:col-span-2">
        <legend className="mb-1.5 text-sm font-medium">Tipo</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map(([value, label]) => (
            <label
              key={value}
              className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-sm has-checked:border-brand has-checked:bg-brand has-checked:text-brand-fg"
            >
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Concepto" name="concept" error={err.concept}>
        <Input id="concept" name="concept" placeholder={hint} required />
      </Field>
      <Field label="Monto" name="amount" error={err.amount}>
        <Input id="amount" name="amount" inputMode="numeric" required />
      </Field>
      {kind === "payment" ? (
        <Field label="Medio de pago" name="method" error={err.method}>
          <select
            id="method"
            name="method"
            className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
          >
            <option value="cash">Efectivo</option>
            <option value="transfer">Transferencia</option>
            <option value="mercadopago">Mercado Pago</option>
          </select>
        </Field>
      ) : null}
      <Field label="Fecha" name="entryDate" error={err.entryDate}>
        <Input
          id="entryDate"
          name="entryDate"
          type="date"
          defaultValue={today}
          required
        />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
        <div>
          <SubmitButton pendingText="Guardando…">
            Agregar movimiento
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
