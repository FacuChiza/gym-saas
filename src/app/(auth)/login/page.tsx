import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <Card className="w-full max-w-sm">
      <h1 className="mb-1 text-xl font-semibold">Ingresar</h1>
      <p className="mb-6 text-sm text-muted">Dueños, entrenadores y socios.</p>
      <LoginForm next={typeof next === "string" ? next : undefined} />
      <p className="mt-6 text-sm text-muted">
        ¿Tenés un gimnasio?{" "}
        <Link href="/registro" className="font-medium text-fg underline">
          Creá tu cuenta
        </Link>
      </p>
    </Card>
  );
}
