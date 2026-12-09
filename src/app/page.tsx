import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonClass } from "@/components/ui";
import { getUser } from "@/lib/auth";

export default async function Home() {
  if (await getUser()) redirect("/panel");
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-6 p-6">
      <h1 className="text-4xl font-bold tracking-tight">
        Tu gimnasio, ordenado.
      </h1>
      <p className="text-lg text-muted">
        Socios, cuotas, recibos, carnet digital y rutinas. Para dueños,
        entrenadores y socios.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/registro" className={buttonClass("primary")}>
          Crear cuenta de gimnasio
        </Link>
        <Link href="/login" className={buttonClass("secondary")}>
          Ingresar
        </Link>
      </div>
    </main>
  );
}
