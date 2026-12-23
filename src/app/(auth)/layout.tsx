import Link from "next/link";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      {children}
      <p className="text-xs text-muted">
        <Link href="/legal/terminos" className="hover:underline">
          Términos
        </Link>{" "}
        ·{" "}
        <Link href="/legal/privacidad" className="hover:underline">
          Privacidad
        </Link>
      </p>
    </main>
  );
}
