import { ClipboardList, Download, Plus, Upload, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Rutinas" };

export default async function RoutinesPage() {
  const session = await requireRole("owner", "trainer");
  const supabase = await createClient();
  const [{ data: routines }, { data: items }, { data: assigned }] =
    await Promise.all([
      supabase
        .from("routines")
        .select("id, name, goal, updated_at")
        .eq("gym_id", session.gym.id)
        .is("archived_at", null)
        .order("updated_at", { ascending: false }),
      supabase
        .from("routine_items")
        .select("routine_id, day")
        .eq("gym_id", session.gym.id),
      supabase
        .from("routine_assignments")
        .select("routine_id")
        .eq("gym_id", session.gym.id),
    ]);
  const stats = new Map<
    string,
    { items: number; days: Set<number>; members: number }
  >();
  const get = (id: string) => {
    let s = stats.get(id);
    if (!s) {
      s = { items: 0, days: new Set(), members: 0 };
      stats.set(id, s);
    }
    return s;
  };
  for (const i of items ?? []) {
    const s = get(i.routine_id);
    s.items++;
    s.days.add(i.day);
  }
  for (const a of assigned ?? []) get(a.routine_id).members++;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Rutinas</h1>
          <p className="text-sm text-muted">
            Armalas en pantalla o subilas desde Excel, y asignalas a tus socios.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/panel/rutinas/plantilla"
            prefetch={false}
            className={buttonClass("secondary")}
          >
            <Download aria-hidden className="size-4" /> Plantilla Excel
          </Link>
          <Link
            href="/panel/rutinas/importar"
            className={buttonClass("secondary")}
          >
            <Upload aria-hidden className="size-4" /> Importar Excel
          </Link>
          <Link href="/panel/rutinas/nueva" className={buttonClass("primary")}>
            <Plus aria-hidden className="size-4" /> Nueva rutina
          </Link>
        </div>
      </div>
      {(routines ?? []).length === 0 ? (
        <Card className="grid justify-items-center gap-3 py-12 text-center">
          <ClipboardList
            aria-hidden
            className="size-10 text-muted"
            strokeWidth={1.5}
          />
          <p className="font-medium">Todavía no hay rutinas</p>
          <p className="max-w-sm text-sm text-muted">
            Creá la primera desde cero o bajá la plantilla, completala en Excel
            y subila.
          </p>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(routines ?? []).map((r) => {
            const s = stats.get(r.id);
            return (
              <li key={r.id}>
                <Link
                  href={`/panel/rutinas/${r.id}`}
                  className="grid h-full gap-2 rounded-ui border border-border bg-surface p-5 shadow-1 transition-shadow hover:shadow-2"
                >
                  <p className="font-semibold">{r.name}</p>
                  {r.goal ? (
                    <p className="line-clamp-2 text-sm text-muted">{r.goal}</p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-muted">
                    <span>
                      {s?.days.size ?? 0} días · {s?.items ?? 0} ejercicios
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users aria-hidden className="size-3.5" />{" "}
                      {s?.members ?? 0}
                    </span>
                    <span>Editada {formatDate(r.updated_at)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
