"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { WEEKDAYS } from "@/lib/format";
import { createClass } from "./actions";

export function ClassForm() {
  const [state, action] = useActionState<FormState, FormData>(createClass, {});
  const err = state.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-3">
      <Field label="Nombre" name="name" error={err.name}>
        <Input id="name" name="name" placeholder="Ej: Funcional" required />
      </Field>
      <Field label="Profe (opcional)" name="coach">
        <Input id="coach" name="coach" />
      </Field>
      <Field label="Día" name="weekday" error={err.weekday}>
        <select
          id="weekday"
          name="weekday"
          className="h-10 rounded-ui border border-border bg-surface px-3 text-sm"
        >
          {WEEKDAYS.map((d, i) => (
            <option key={d} value={i + 1}>
              {d}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Hora" name="startTime" error={err.startTime}>
        <Input
          id="startTime"
          name="startTime"
          type="time"
          defaultValue="19:00"
          required
        />
      </Field>
      <Field label="Duración (min)" name="durationMin" error={err.durationMin}>
        <Input
          id="durationMin"
          name="durationMin"
          inputMode="numeric"
          defaultValue="60"
          required
        />
      </Field>
      <Field label="Cupo" name="capacity" error={err.capacity}>
        <Input
          id="capacity"
          name="capacity"
          inputMode="numeric"
          defaultValue="15"
          required
        />
      </Field>
      <div className="grid gap-3 sm:col-span-3">
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
        {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
        <div>
          <SubmitButton pendingText="Creando…">Crear clase</SubmitButton>
        </div>
      </div>
    </form>
  );
}
