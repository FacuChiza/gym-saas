import { CheckCircle2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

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
      <p className="mt-6 text-sm opacity-80">{card.gym_name}</p>
    </main>
  );
}
