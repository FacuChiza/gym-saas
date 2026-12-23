"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form";
import { logWorkout } from "./actions";

function Save() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-10 shrink-0 rounded-full bg-brand px-4 text-sm font-semibold text-brand-fg disabled:opacity-50"
    >
      {pending ? "…" : "Anotar"}
    </button>
  );
}

const input =
  "h-10 w-full min-w-0 rounded-xl border border-border bg-bg px-2 text-center text-base tabular-nums";

/** Anotar rápido peso y repeticiones de un ejercicio, desde la rutina. */
export function LogForm({
  exerciseId,
  exerciseName,
  last,
}: {
  exerciseId: string | null;
  exerciseName: string;
  last?: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(logWorkout, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="grid gap-1.5">
      <input type="hidden" name="exerciseId" value={exerciseId ?? ""} />
      <input type="hidden" name="exerciseName" value={exerciseName} />
      <div className="flex items-center gap-2">
        <label className="flex-1">
          <span className="sr-only">Peso en kg</span>
          <input
            name="weight"
            inputMode="decimal"
            placeholder="kg"
            className={input}
          />
        </label>
        <span aria-hidden className="text-muted">
          ×
        </span>
        <label className="flex-1">
          <span className="sr-only">Repeticiones</span>
          <input
            name="reps"
            inputMode="numeric"
            placeholder="reps"
            className={input}
          />
        </label>
        <Save />
      </div>
      <p
        className={`text-xs ${state.error ? "text-danger" : "text-muted"}`}
        aria-live="polite"
      >
        {state.error ??
          (state.ok ? "Anotado. " : "") + (last ? `Última vez: ${last}` : "")}
      </p>
    </form>
  );
}
