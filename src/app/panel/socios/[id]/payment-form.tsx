"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { formatMoney } from "@/lib/format";
import { registerPayment } from "../actions";

type Plan = { id: string; name: string; price: number };

export function PaymentForm({
  memberId,
  plans,
  defaultPlanId,
  today,
}: {
  memberId: string;
  plans: Plan[];
  defaultPlanId: string | null;
  today: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(
    registerPayment,
    {},
  );
  const initial = plans.find((p) => p.id === defaultPlanId) ?? plans[0];
  const [planId, setPlanId] = useState(initial?.id ?? "");
  const [amount, setAmount] = useState(String(initial?.price ?? ""));
  const err = state.fieldErrors ?? {};

  if (plans.length === 0) {
    return (
      <p className="text-sm text-muted">
        Primero creá un plan en{" "}
        <Link href="/panel/planes" className="underline">
          Planes
        </Link>
        .
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="memberId" value={memberId} />
      <Field label="Plan" name="planId" error={err.planId}>
        <select
          id="planId"
          name="planId"
          value={planId}
          onChange={(e) => {
            setPlanId(e.target.value);
            const p = plans.find((x) => x.id === e.target.value);
            if (p) setAmount(String(p.price));
          }}
          className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {formatMoney(p.price)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Monto" name="amount" error={err.amount}>
        <Input
          id="amount"
          name="amount"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          required
        />
      </Field>
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">Medio de pago</legend>
        <div className="flex flex-wrap gap-2">
          {[
            ["cash", "Efectivo"],
            ["transfer", "Transferencia"],
            ["mercadopago", "Mercado Pago"],
          ].map(([value, label], i) => (
            <label
              key={value}
              className="cursor-pointer rounded-full border border-border px-3 py-1.5 text-sm has-checked:border-brand has-checked:bg-brand has-checked:text-brand-fg"
            >
              <input
                type="radio"
                name="method"
                value={value}
                defaultChecked={i === 0}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Fecha de pago" name="paidAt" error={err.paidAt}>
        <Input
          id="paidAt"
          name="paidAt"
          type="date"
          defaultValue={today}
          max={today}
          required
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Nota (opcional)" name="notes">
          <Input
            id="notes"
            name="notes"
            placeholder="Ej: pagó con descuento por hermanos"
          />
        </Field>
      </div>
      <div className="grid gap-3 sm:col-span-2">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok ? (
          <Alert tone="success">
            {state.ok}{" "}
            {state.receiptId ? (
              <Link
                href={`/panel/recibos/${state.receiptId}`}
                className="font-medium underline"
              >
                Ver recibo
              </Link>
            ) : null}
          </Alert>
        ) : null}
        <div>
          <SubmitButton pendingText="Registrando…">Registrar pago</SubmitButton>
        </div>
      </div>
    </form>
  );
}
