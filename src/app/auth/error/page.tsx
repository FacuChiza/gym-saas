import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Link vencido" };

export default function AuthErrorPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <h1 className="mb-2 text-xl font-semibold">El link no funcionó</h1>
        <p className="mb-6 text-sm text-muted">
          Puede que haya vencido o que ya lo hayas usado. Si confirmaste la
          cuenta, ingresá directamente.
        </p>
        <div className="grid gap-2">
          <Link href="/login" className={buttonClass("primary")}>
            Ir a ingresar
          </Link>
          <Link href="/recuperar" className={buttonClass("ghost")}>
            Recuperar contraseña
          </Link>
        </div>
      </Card>
    </main>
  );
}
