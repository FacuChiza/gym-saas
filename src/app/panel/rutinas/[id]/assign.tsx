"use client";

import { Search } from "lucide-react";
import { useState, useTransition } from "react";
import { Button, Card, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { assignRoutine } from "../actions";

export type AssignMember = {
  id: string;
  name: string;
  otherRoutine: string | null;
};

export function AssignPanel({
  routineId,
  members,
  initial,
}: {
  routineId: string;
  members: AssignMember[];
  initial: string[];
}) {
  const [selected, setSelected] = useState(new Set(initial));
  const [q, setQ] = useState("");
  const [state, setState] = useState<FormState>({});
  const [pending, start] = useTransition();
  const needle = q.trim().toLowerCase();
  const shown = members
    .filter((m) => !needle || m.name.toLowerCase().includes(needle))
    .sort(
      (a, b) =>
        Number(selected.has(b.id)) - Number(selected.has(a.id)) ||
        a.name.localeCompare(b.name),
    );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Card className="grid content-start gap-3 p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">Socios con esta rutina</h2>
        <span className="text-sm text-muted tabular-nums">{selected.size}</span>
      </div>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
        />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar socio"
          aria-label="Buscar socio"
          className="pl-9"
        />
      </div>
      <ul className="-mx-2 max-h-80 overflow-y-auto">
        {shown.map((m) => (
          <li key={m.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded-ui px-2 py-1.5 hover:bg-bg">
              <input
                type="checkbox"
                checked={selected.has(m.id)}
                onChange={() => toggle(m.id)}
                className="size-4 accent-[var(--brand)]"
              />
              <span className="min-w-0 flex-1 truncate text-sm">{m.name}</span>
              {m.otherRoutine && !selected.has(m.id) ? (
                <span
                  className="truncate text-xs text-muted"
                  title="Tiene otra rutina; si lo marcás se reemplaza"
                >
                  {m.otherRoutine}
                </span>
              ) : null}
            </label>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () =>
            setState(await assignRoutine(routineId, [...selected])),
          )
        }
      >
        {pending ? "Guardando..." : "Guardar asignación"}
      </Button>
      <p className="text-sm text-muted" aria-live="polite">
        {state.error ??
          state.ok ??
          "Cada socio tiene una rutina. Si ya tenía otra, se reemplaza."}
      </p>
    </Card>
  );
}
