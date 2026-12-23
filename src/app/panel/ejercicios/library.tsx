import { Search } from "lucide-react";
import Link from "next/link";
import { ExerciseMedia } from "@/components/exercise-media";
import { Input } from "@/components/ui";
import type { Session } from "@/lib/auth";
import { MUSCLE_GROUPS } from "@/lib/exercises";
import { normalizeName } from "@/lib/routines";
import { createClient } from "@/lib/supabase/server";

export { MUSCLE_GROUPS };

export async function ExerciseLibrary({
  session,
  q,
  group,
}: {
  session: Session;
  q: string;
  group: string | null;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("exercises")
    .select("id, gym_id, name, muscle_group, equipment, images")
    .or(`gym_id.is.null,gym_id.eq.${session.gym.id}`)
    .order("name");
  if (group) query = query.eq("muscle_group", group);
  const { data } = await query;
  const needle = normalizeName(q);
  const list = (data ?? []).filter(
    (e) => !needle || normalizeName(e.name).includes(needle),
  );

  const chip = (label: string, value: string | null) => {
    const params = new URLSearchParams();
    if (value) params.set("grupo", value);
    if (q) params.set("q", q);
    const active = value === group;
    return (
      <Link
        key={label}
        href={`/panel/ejercicios${params.size ? `?${params}` : ""}`}
        aria-current={active ? "page" : undefined}
        className="shrink-0 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="grid gap-4">
      <search>
        <form className="relative">
          {group ? <input type="hidden" name="grupo" value={group} /> : null}
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Buscar ejercicio"
            aria-label="Buscar ejercicio"
            className="h-11 pl-9"
          />
        </form>
      </search>
      <nav
        aria-label="Grupos musculares"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {chip("Todos", null)}
        {MUSCLE_GROUPS.map((g) => chip(g, g))}
      </nav>
      {list.length === 0 ? (
        <p className="py-10 text-center text-muted">
          No encontramos ejercicios con esa búsqueda.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((e) => (
            <li key={e.id}>
              <Link
                href={`/panel/ejercicios/${e.id}`}
                className="block overflow-hidden rounded-2xl border border-border bg-surface shadow-1 transition-shadow hover:shadow-2"
              >
                <ExerciseMedia images={e.images} name={e.name} />
                <div className="p-3">
                  <p className="text-sm leading-snug font-semibold">{e.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {e.gym_id ? (
                      <span className="font-medium text-brand">Del gym · </span>
                    ) : null}
                    {e.muscle_group}
                    {e.equipment ? ` · ${e.equipment}` : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
