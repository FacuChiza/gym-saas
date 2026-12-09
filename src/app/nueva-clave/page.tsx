import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { NewPasswordForm } from "./new-password-form";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default async function NewPasswordPage() {
  if (!(await getUser())) redirect("/recuperar");
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-6 text-xl font-semibold">
          Elegí una contraseña nueva
        </h1>
        <NewPasswordForm />
      </Card>
    </main>
  );
}
