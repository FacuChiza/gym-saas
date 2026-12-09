import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { MemberHome } from "./_member/member-home";

export const metadata: Metadata = { title: "Inicio" };

const NEXT_UP: Record<string, string[]> = {
  owner: [
    "Socios y planes",
    "Registrar pagos y recibos",
    "Carnet digital",
    "Alertas de vencimiento",
  ],
  trainer: [
    "Biblioteca de ejercicios",
    "Armar rutinas",
    "Asignar rutinas a socios",
  ],
};

export default async function PanelHome() {
  const session = await getSession();
  const first = session.fullName.split(" ")[0] || "hola";
  if (session.role === "member") return <MemberHome session={session} />;

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Hola, {first}</h1>
      <Card>
        <h2 className="mb-2 font-semibold">Próximamente en este panel</h2>
        <ul className="list-inside list-disc text-sm text-muted">
          {NEXT_UP[session.role].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
