import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { ImportRoutineForm } from "./import-form";

export const metadata: Metadata = { title: "Importar rutina" };

export default async function ImportRoutinePage() {
  await requireRole("owner", "trainer");
  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <div>
        <h1 className="text-2xl font-semibold">Importar rutina desde Excel</h1>
        <p className="text-sm text-muted">
          Una fila por ejercicio. Si el nombre coincide con la biblioteca, el
          socio ve las fotos. Después de importar la podés editar.
        </p>
      </div>
      <Link
        href="/panel/rutinas/plantilla"
        prefetch={false}
        className={buttonClass("secondary", "justify-self-start")}
      >
        <Download aria-hidden className="size-4" /> Bajar plantilla
      </Link>
      <Card>
        <ImportRoutineForm />
      </Card>
    </div>
  );
}
