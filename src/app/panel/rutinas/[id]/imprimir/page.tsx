import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { RoutineSheet } from "@/components/routine-sheet";
import { getSession } from "@/lib/auth";
import { getRoutine } from "@/lib/routines";
import { getViewedMember } from "@/lib/viewed-member";

export const metadata: Metadata = { title: "Rutina para imprimir" };

export default async function PrintRoutinePage({
  params,
}: PageProps<"/panel/rutinas/[id]/imprimir">) {
  const { id } = await params;
  const session = await getSession();
  const routine = await getRoutine(id);
  if (!routine || routine.gymId !== session.gym.id) notFound();
  const isMember = session.role === "member";
  const member = isMember ? await getViewedMember(session) : null;

  return (
    <div className="grid gap-5 p-4 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={isMember ? "/panel/rutina" : `/panel/rutinas/${id}`}
          className="text-sm text-muted hover:text-fg"
        >
          ← Volver
        </Link>
        <PrintButton label="Guardar PDF / Imprimir" />
      </div>
      <RoutineSheet
        gym={session.gym}
        routine={routine}
        memberName={member?.full_name}
      />
    </div>
  );
}
