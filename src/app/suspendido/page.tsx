import type { Metadata } from "next";
import { Card } from "@/components/ui";

export const metadata: Metadata = { title: "Cuenta suspendida" };

export default function SuspendedPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <h1 className="text-xl font-semibold">Cuenta en pausa</h1>
        <p className="mt-2 text-sm text-muted">
          El acceso a este gimnasio está suspendido por el momento. Tus datos
          están guardados. Si sos el dueño, comunicate con soporte para
          reactivarlo.
        </p>
        <form action="/auth/salir" method="post" className="mt-5">
          <button type="submit" className="text-sm font-medium underline">
            Cerrar sesión
          </button>
        </form>
      </Card>
    </main>
  );
}
