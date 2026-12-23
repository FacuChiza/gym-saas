import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { ExerciseForm } from "../exercise-form";

export const metadata: Metadata = { title: "Nuevo ejercicio" };

export default async function NewExercisePage() {
  await requireRole("owner", "trainer");
  return (
    <div className="grid gap-5">
      <div>
        <Link
          href="/panel/ejercicios"
          className="text-sm text-muted hover:text-fg"
        >
          ← Ejercicios
        </Link>
        <h1 className="text-2xl font-semibold">Nuevo ejercicio</h1>
        <p className="text-sm text-muted">
          Queda solo para tu gimnasio y lo podés usar en las rutinas.
        </p>
      </div>
      <Card>
        <ExerciseForm />
      </Card>
    </div>
  );
}
