import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { GymForm } from "./gym-form";

export const metadata: Metadata = { title: "Tu gimnasio" };

export default async function OnboardingPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { count } = await supabase
    .from("gym_memberships")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (count) redirect("/panel");

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h1 className="mb-1 text-xl font-semibold">Datos del gimnasio</h1>
        <p className="mb-6 text-sm text-muted">
          Si sos socio o entrenador, pedile al gimnasio que te dé de alta en vez
          de crear uno.
        </p>
        <GymForm />
      </Card>
    </main>
  );
}
