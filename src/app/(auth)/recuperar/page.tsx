import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { RecoverForm } from "./recover-form";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function RecoverPage() {
  return (
    <Card className="w-full max-w-sm">
      <h1 className="mb-1 text-xl font-semibold">Recuperar contraseña</h1>
      <p className="mb-6 text-sm text-muted">
        Te mandamos un link para crear una nueva.
      </p>
      <RecoverForm />
      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="font-medium text-fg underline">
          Volver a ingresar
        </Link>
      </p>
    </Card>
  );
}
