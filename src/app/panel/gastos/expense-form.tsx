"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { EXPENSE_CATEGORIES } from "@/lib/validations/member";
import { addExpense } from "./actions";

export function ExpenseForm({ today }: { today: string }) {
  const [state, action] = useActionState<FormState, FormData>(addExpense, {});
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <Field label="Categoría" name="category" error={err.category}>
        <select
          id="category"
          name="category"
          className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
        >
          {EXPENSE_CATEGORIES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Monto" name="amount" error={err.amount}>
        <Input id="amount" name="amount" inputMode="numeric" required />
      </Field>
      <Field label="Detalle (opcional)" name="description">
        <Input
          id="description"
          name="description"
          placeholder="Ej: sueldo de Martín, cinta nueva"
        />
      </Field>
      <Field label="Fecha" name="spentAt" error={err.spentAt}>
        <Input
          id="spentAt"
          name="spentAt"
          type="date"
          defaultValue={today}
          max={today}
          required
        />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
        <div>
          <SubmitButton pendingText="Guardando…">Agregar gasto</SubmitButton>
        </div>
      </div>
    </form>
  );
}
