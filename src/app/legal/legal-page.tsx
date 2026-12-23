import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/" className="text-sm text-muted hover:text-fg">
        ← Inicio
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-muted">Última actualización: {updated}</p>
      <div className="mt-8 grid gap-6 text-pretty leading-relaxed [&_h2]:mb-1 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1">
        {children}
      </div>
      <p className="mt-10 border-t border-border pt-4 text-sm text-muted">
        Ver también:{" "}
        <Link href="/legal/terminos" className="underline">
          Términos y condiciones
        </Link>{" "}
        ·{" "}
        <Link href="/legal/privacidad" className="underline">
          Política de privacidad
        </Link>
      </p>
    </main>
  );
}
