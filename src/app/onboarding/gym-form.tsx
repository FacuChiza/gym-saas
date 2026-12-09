"use client";

import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, Field, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { slugify } from "@/lib/validations/gym";
import { createGym } from "./actions";

export function GymForm() {
  const [state, action] = useActionState<FormState, FormData>(createGym, {});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} className="grid gap-4">
      <Field label="Nombre del gimnasio" name="name" error={err.name}>
        <Input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          aria-invalid={!!err.name}
        />
      </Field>
      <Field
        label="Dirección"
        name="slug"
        error={err.slug}
        hint={`Tus socios entran en /g/${slug || "tu-gym"}`}
      >
        <Input
          id="slug"
          name="slug"
          required
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
          aria-invalid={!!err.slug}
        />
      </Field>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      <SubmitButton pendingText="Creando…">Crear gimnasio</SubmitButton>
    </form>
  );
}
