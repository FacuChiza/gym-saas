"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { Gym } from "@/lib/auth";
import type { FormState } from "@/lib/form";
import { updateBranding } from "./actions";

export function BrandingForm({ gym }: { gym: Gym }) {
  const [state, action] = useActionState<FormState, FormData>(
    updateBranding,
    {},
  );
  const [color, setColor] = useState(gym.brandColor);
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="grid max-w-md gap-4">
      <Field label="Nombre" name="name" error={err.name}>
        <Input
          id="name"
          name="name"
          defaultValue={gym.name}
          required
          aria-invalid={!!err.name}
        />
      </Field>
      <Field label="Color de marca" name="brandColor" error={err.brandColor}>
        <div className="flex items-center gap-3">
          <input
            id="brandColor"
            name="brandColor"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded-ui border border-border bg-surface"
          />
          <code className="text-sm text-muted">{color}</code>
        </div>
      </Field>
      <Field
        label="Logo"
        name="logo"
        error={err.logo}
        hint="PNG, JPG o WEBP, hasta 2 MB. Ideal cuadrado."
      >
        <Input
          id="logo"
          name="logo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="py-1.5"
        />
      </Field>
      <Field
        label="WhatsApp del gimnasio"
        name="whatsappPhone"
        error={err.whatsappPhone}
        hint="Con código de país, sin + ni espacios. Ej: 5493511234567"
      >
        <Input
          id="whatsappPhone"
          name="whatsappPhone"
          inputMode="tel"
          defaultValue={gym.whatsappPhone ?? ""}
          aria-invalid={!!err.whatsappPhone}
        />
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      {state.ok ? <Alert tone="success">{state.ok}</Alert> : null}
      <div>
        <SubmitButton>Guardar</SubmitButton>
      </div>
    </form>
  );
}
