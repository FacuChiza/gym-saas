import { Archive, ArrowLeft, Copy, FileDown, Printer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Button, buttonClass } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { getRoutine } from "@/lib/routines";
import { createClient } from "@/lib/supabase/server";
import { archiveRoutine, duplicateRoutine } from "../actions";
import { type AssignMember, AssignPanel } from "./assign";
import { RoutineEditor } from "./editor";

export const metadata: Metadata = { title: "Rutina" };

export default async function RoutinePage({
  params,
}: PageProps<"/panel/rutinas/[id]">) {
  const { id } = await params;
  const session = await requireRole("owner", "trainer");
  const routine = await getRoutine(id);
  if (!routine || routine.gymId !== session.gym.id) notFound();

  const supabase = await createClient();
  const [{ data: exercises }, { data: members }, { data: assignments }] =
    await Promise.all([
      supabase
        .from("exercises")
        .select("id, name, muscle_group")
        .or(`gym_id.is.null,gym_id.eq.${session.gym.id}`)
        .order("name"),
      supabase
        .from("members")
        .select("id, full_name")
        .eq("gym_id", session.gym.id)
        .is("archived_at", null)
        .order("full_name"),
      supabase
        .from("routine_assignments")
        .select("member_id, routine_id, routines(name)")
        .eq("gym_id", session.gym.id),
    ]);
  const byMember = new Map((assignments ?? []).map((a) => [a.member_id, a]));
  const assignMembers: AssignMember[] = (members ?? []).map((m) => {
    const a = byMember.get(m.id);
    return {
      id: m.id,
      name: m.full_name,
      otherRoutine:
        a && a.routine_id !== id ? (a.routines?.name ?? "Otra rutina") : null,
    };
  });
  const assignedHere = (assignments ?? [])
    .filter((a) => a.routine_id === id)
    .map((a) => a.member_id);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/panel/rutinas"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft aria-hidden className="size-4" /> Rutinas
        </Link>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/panel/rutinas/${id}/excel`}
            className={buttonClass("secondary")}
          >
            <FileDown aria-hidden className="size-4" /> Excel
          </a>
          <Link
            href={`/panel/rutinas/${id}/imprimir`}
            className={buttonClass("secondary")}
          >
            <Printer aria-hidden className="size-4" /> PDF
          </Link>
          <form action={duplicateRoutine.bind(null, id)}>
            <Button variant="secondary">
              <Copy aria-hidden className="size-4" /> Duplicar
            </Button>
          </form>
          <form action={archiveRoutine.bind(null, id)}>
            <ConfirmButton
              label="Archivar"
              confirmLabel="Sí, archivar"
              warning={
                assignedHere.length > 0
                  ? `La sacás de la lista y ${assignedHere.length === 1 ? "el socio que la tiene se queda" : `los ${assignedHere.length} socios que la tienen se quedan`} sin rutina.`
                  : "La sacás de la lista de rutinas."
              }
            />
          </form>
        </div>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <RoutineEditor
          routineId={id}
          initial={{
            name: routine.name,
            goal: routine.goal ?? "",
            notes: routine.notes ?? "",
            items: routine.items.map((i) => ({
              key: i.id,
              day: i.day,
              exerciseId: i.exerciseId,
              exerciseName: i.exerciseName,
              sets: i.sets ?? "",
              reps: i.reps ?? "",
              load: i.load ?? "",
              rest: i.rest ?? "",
              notes: i.notes ?? "",
            })),
          }}
          exercises={(exercises ?? []).map((e) => ({
            id: e.id,
            name: e.name,
            group: e.muscle_group,
          }))}
        />
        <AssignPanel
          routineId={id}
          members={assignMembers}
          initial={assignedHere}
        />
      </div>
    </div>
  );
}
