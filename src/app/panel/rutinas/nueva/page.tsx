import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { NewRoutineForm } from "./new-routine-form";

export const metadata: Metadata = { title: "Nueva rutina" };

export default async function NewRoutinePage() {
  await requireRole("owner", "trainer");
  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <h1 className="text-2xl font-semibold">Nueva rutina</h1>
      <Card>
        <NewRoutineForm />
      </Card>
    </div>
  );
}
