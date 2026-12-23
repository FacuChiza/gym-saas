"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { Alert, Button, Card, Input } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { saveRoutine } from "../actions";

export type EditorExercise = { id: string; name: string; group: string };
export type EditorItem = {
  key: string;
  day: number;
  exerciseId: string | null;
  exerciseName: string;
  sets: string;
  reps: string;
  load: string;
  rest: string;
  notes: string;
};

let seq = 0;
const newKey = () => `n${++seq}`;
const blank = (day: number): EditorItem => ({
  key: newKey(),
  day,
  exerciseId: null,
  exerciseName: "",
  sets: "",
  reps: "",
  load: "",
  rest: "",
  notes: "",
});

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function RoutineEditor({
  routineId,
  initial,
  exercises,
}: {
  routineId: string;
  initial: { name: string; goal: string; notes: string; items: EditorItem[] };
  exercises: EditorExercise[];
}) {
  const listId = useId();
  const [name, setName] = useState(initial.name);
  const [goal, setGoal] = useState(initial.goal);
  const [notes, setNotes] = useState(initial.notes);
  const [items, setItems] = useState<EditorItem[]>(
    initial.items.length ? initial.items : [blank(1)],
  );
  const [extraDays, setExtraDays] = useState<number[]>([]);
  const [state, setState] = useState<FormState>({});
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const [pending, start] = useTransition();
  const byName = useMemo(
    () => new Map(exercises.map((e) => [norm(e.name), e])),
    [exercises],
  );

  const days = [...new Set([...items.map((i) => i.day), ...extraDays])].sort(
    (a, b) => a - b,
  );

  const update = (key: string, patch: Partial<EditorItem>) => {
    setDirty(true);
    setItems((prev) =>
      prev.map((it) => (it.key === key ? { ...it, ...patch } : it)),
    );
  };
  const remove = (key: string) => {
    setDirty(true);
    setItems((prev) => prev.filter((it) => it.key !== key));
  };
  const add = (day: number) => {
    setDirty(true);
    setItems((prev) => {
      const lastIdx = prev.findLastIndex((it) => it.day <= day);
      const next = [...prev];
      next.splice(lastIdx + 1, 0, blank(day));
      return next;
    });
  };
  const addDay = () => {
    const next = (days.at(-1) ?? 0) + 1;
    if (next > 7) return;
    setExtraDays((d) => [...d, next]);
    add(next);
  };

  const save = () =>
    start(async () => {
      const payload = {
        name,
        goal,
        notes,
        items: items
          .filter((it) => it.exerciseName.trim())
          .map(({ key: _key, ...it }) => it),
      };
      const res = await saveRoutine(routineId, payload);
      setState(res);
      if (res.ok) setDirty(false);
    });

  return (
    <div className="grid gap-4">
      <datalist id={listId}>
        {exercises.map((e) => (
          <option key={e.id} value={e.name}>
            {e.group}
          </option>
        ))}
      </datalist>

      <Card className="grid gap-3 p-5 sm:grid-cols-2">
        <label
          className="grid gap-1.5 text-sm font-medium"
          htmlFor={`${listId}-name`}
        >
          Nombre
          <Input
            id={`${listId}-name`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setDirty(true);
            }}
            required
          />
        </label>
        <label
          className="grid gap-1.5 text-sm font-medium"
          htmlFor={`${listId}-goal`}
        >
          Objetivo
          <Input
            id={`${listId}-goal`}
            value={goal}
            onChange={(e) => {
              setGoal(e.target.value);
              setDirty(true);
            }}
            placeholder="Ej: Hipertrofia"
          />
        </label>
        <label
          className="grid gap-1.5 text-sm font-medium sm:col-span-2"
          htmlFor={`${listId}-notes`}
        >
          Indicaciones generales
          <Input
            id={`${listId}-notes`}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setDirty(true);
            }}
            placeholder="Ej: Entrar en calor 10 minutos antes"
          />
        </label>
      </Card>

      {days.map((day) => {
        const rows = items.filter((it) => it.day === day);
        return (
          <Card key={day} className="grid gap-3 p-4 sm:p-5">
            <h2 className="font-semibold">Día {day}</h2>
            <div className="hidden grid-cols-[minmax(0,3fr)_repeat(4,minmax(0,1fr))_minmax(0,2fr)_2.5rem] gap-2 px-1 text-xs font-medium text-muted md:grid">
              <span>Ejercicio</span>
              <span>Series</span>
              <span>Reps</span>
              <span>Carga</span>
              <span>Descanso</span>
              <span>Notas</span>
              <span />
            </div>
            <ul className="grid gap-3 md:gap-2">
              {rows.map((it, idx) => {
                const linked = it.exerciseId !== null;
                return (
                  <li
                    key={it.key}
                    className="grid grid-cols-4 gap-2 rounded-ui border border-border p-3 md:grid-cols-[minmax(0,3fr)_repeat(4,minmax(0,1fr))_minmax(0,2fr)_2.5rem] md:border-0 md:p-0"
                  >
                    <div className="col-span-4 md:col-span-1">
                      <Input
                        list={listId}
                        value={it.exerciseName}
                        aria-label={`Ejercicio ${idx + 1} del día ${day}`}
                        placeholder="Buscá o escribí un ejercicio"
                        onChange={(e) => {
                          const match = byName.get(norm(e.target.value));
                          update(it.key, {
                            exerciseName: e.target.value,
                            exerciseId: match?.id ?? null,
                          });
                        }}
                        className={linked ? "border-success/60" : ""}
                        title={
                          linked
                            ? "Vinculado a la biblioteca: el socio ve las fotos"
                            : undefined
                        }
                      />
                    </div>
                    {(
                      [
                        ["sets", "Series", "4"],
                        ["reps", "Reps", "10-12"],
                        ["load", "Carga", "20 kg"],
                        ["rest", "Descanso", "90s"],
                      ] as const
                    ).map(([field, label, ph]) => (
                      <Input
                        key={field}
                        value={it[field]}
                        aria-label={label}
                        placeholder={ph}
                        className="px-2 sm:px-3"
                        onChange={(e) =>
                          update(it.key, { [field]: e.target.value })
                        }
                      />
                    ))}
                    <Input
                      className="col-span-3 md:col-span-1"
                      value={it.notes}
                      aria-label="Notas"
                      placeholder="Notas"
                      onChange={(e) =>
                        update(it.key, { notes: e.target.value })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="size-10 px-0"
                      onClick={() => remove(it.key)}
                      aria-label={`Quitar ${it.exerciseName || "ejercicio"}`}
                    >
                      <Trash2 aria-hidden className="size-4 shrink-0" />
                    </Button>
                  </li>
                );
              })}
            </ul>
            <Button
              type="button"
              variant="ghost"
              className="justify-self-start"
              onClick={() => add(day)}
            >
              <Plus aria-hidden className="size-4" /> Agregar ejercicio
            </Button>
          </Card>
        );
      })}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded-ui border border-border bg-surface/95 p-3 shadow-2 backdrop-blur">
        <Button type="button" onClick={save} disabled={pending || !name.trim()}>
          {pending ? "Guardando..." : "Guardar rutina"}
        </Button>
        {days.length < 7 ? (
          <Button type="button" variant="secondary" onClick={addDay}>
            <Plus aria-hidden className="size-4" /> Agregar día
          </Button>
        ) : null}
        <span className="text-sm text-muted" aria-live="polite">
          {dirty ? "Cambios sin guardar" : state.ok ? state.ok : ""}
        </span>
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}
      </div>
    </div>
  );
}
