"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form";
import { bookClass } from "./actions";

function Submit({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Reservando…" : label}
    </button>
  );
}

/** Reserva un lugar. Con `members` el staff elige a quién anotar. */
export function BookForm({
  classId,
  date,
  memberId,
  members,
  label = "Reservar",
  className = "h-11 rounded-full bg-brand px-5 text-sm font-semibold text-brand-fg disabled:opacity-50",
}: {
  classId: string;
  date: string;
  memberId?: string;
  members?: { id: string; name: string }[];
  label?: string;
  className?: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(bookClass, {});
  return (
    <form action={action} className="grid justify-items-end gap-1">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="date" value={date} />
      {memberId ? (
        <input type="hidden" name="memberId" value={memberId} />
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        {members ? (
          <select
            name="memberId"
            aria-label="Socio"
            className="h-10 min-w-48 rounded-ui border border-border bg-surface px-3 text-sm"
          >
            <option value="">Elegí un socio</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        ) : null}
        <Submit label={label} className={className} />
      </div>
      {state.error ? (
        <p role="alert" className="text-xs text-danger">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
