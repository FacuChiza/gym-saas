import { Dumbbell, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { MemberPage } from "../_member/member-page";
import { ExerciseLibrary, MUSCLE_GROUPS } from "./library";

export const metadata: Metadata = { title: "Ejercicios" };

export default async function EjerciciosPage({
  searchParams,
}: PageProps<"/panel/ejercicios">) {
  const session = await getSession();
  const { q, grupo } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const group =
    typeof grupo === "string" && MUSCLE_GROUPS.includes(grupo) ? grupo : null;
  const library = <ExerciseLibrary session={session} q={query} group={group} />;

  if (session.role === "member") {
    return (
      <MemberPage title="Ejercicios" icon={Dumbbell}>
        {library}
      </MemberPage>
    );
  }
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Ejercicios</h1>
          <p className="text-sm text-muted">
            Biblioteca con fotos del movimiento. Se usa para armar rutinas.
          </p>
        </div>
        <Link href="/panel/ejercicios/nuevo" className={buttonClass("primary")}>
          <Plus aria-hidden className="size-4" /> Ejercicio propio
        </Link>
      </div>
      {library}
    </div>
  );
}
