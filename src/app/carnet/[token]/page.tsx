import { CheckCircle2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { StaffCheckIn } from "./staff-checkin";

export const metadata: Metadata = {
  title: "Verificación de carnet",
  robots: { index: false },
};

// Lo que ve recepción al escanear el QR del carnet.
export default async function VerifyCardPage({
  params,
}: PageProps<"/carnet/[token]">) {
  const token = z.uuid().safeParse((await params).token);
  if (!token.success) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("verify_card", { p_token: token.data });
  const card = data?.[0];
  if (!card) notFound();

  // Si quien abre el link es dueño o entrenador de ese gimnasio, puede registrar el ingreso.
  let staffMemberId: string | null = null;
  const user = await getUser();
  if (user) {
    const { data: m } = await supabase
      .from("members")
      .select("id, gym_id")
      .eq("card_token", token.data)
      .maybeSingle();
    if (m) {
      const { data: role } = await supabase
        .from("gym_memberships")
        .select("role")
        .eq("gym_id", m.gym_id)
        .eq("user_id", user.id)
        .in("role", ["owner", "trainer"])
        .maybeSingle();
      if (role) staffMemberId = m.id;
    }
  }

  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center text-white"
      style={{ background: card.valid ? "#15803d" : "#b91c1c" }}
    >
      {card.valid ? (
        <CheckCircle2 aria-hidden className="size-24" />
      ) : (
        <XCircle aria-hidden className="size-24" />
      )}
      <h1 className="text-4xl font-bold">
        {card.valid ? "Carnet vigente" : "Carnet vencido"}
      </h1>
      <p className="text-2xl">{card.first_name}</p>
      <p className="text-lg opacity-90">
        {card.paid_until
          ? `Cuota paga hasta el ${formatDate(card.paid_until)}`
          : "Sin pagos registrados"}
      </p>
      {staffMemberId ? <StaffCheckIn memberId={staffMemberId} /> : null}
      <p className="mt-6 text-sm opacity-80">{card.gym_name}</p>
    </main>
  );
}
