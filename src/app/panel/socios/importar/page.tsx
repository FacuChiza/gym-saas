import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Importar socios" };

export default async function ImportPage() {
  await requireRole("owner");
  return (
    <div className="grid gap-5">
      <div>
        <Link href="/panel/socios" className="text-sm text-muted hover:text-fg">
          ← Socios
        </Link>
        <h1 className="text-2xl font-semibold">Importar socios desde Excel</h1>
      </div>
      <Card className="grid gap-3">
        <h2 className="font-semibold">1. Bajá la plantilla</h2>
        <p className="text-sm text-muted">
          Columnas: Nombre y apellido, DNI, Teléfono, Email, Plan y Pagado
          hasta. Solo el nombre es obligatorio. Si cargás "Pagado hasta" junto
          con el plan, el socio queda al día hasta esa fecha. También sirve tu
          propio Excel si las columnas se llaman parecido.
        </p>
        <Link
          href="/panel/socios/plantilla"
          prefetch={false}
          className={buttonClass("secondary", "w-fit")}
        >
          <Download aria-hidden className="size-4" /> Descargar plantilla
        </Link>
      </Card>
      <Card className="grid gap-3">
        <h2 className="font-semibold">2. Subila y revisá</h2>
        <p className="text-sm text-muted">
          Antes de guardar te mostramos qué filas entran y cuáles tienen
          errores.
        </p>
        <ImportForm />
      </Card>
    </div>
  );
}
