import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function SignupPage() {
  return (
    <Card className="w-full max-w-sm">
      <h1 className="mb-1 text-xl font-semibold">
        Creá la cuenta de tu gimnasio
      </h1>
      <p className="mb-6 text-sm text-muted">
        Primero tu usuario, después los datos del gym.
      </p>
      <SignupForm />
      <p className="mt-6 text-sm text-muted">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-medium text-fg underline">
          Ingresá
        </Link>
      </p>
    </Card>
  );
}
