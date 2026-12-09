import { LogOut, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui";
import { requireMember } from "../_member/guard";
import { MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function CuentaPage() {
  const session = await requireMember();
  const rows = [
    ["Nombre", session.fullName || "Sin cargar"],
    ["Email", session.email],
    ["Gimnasio", session.gym.name],
  ];
  return (
    <MemberPage title="Mi cuenta" icon={UserRound}>
      <dl className="mx-auto grid max-w-md gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-surface p-4 shadow-1">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-lg font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <form
        action="/auth/salir"
        method="post"
        className="mx-auto mt-6 max-w-md"
      >
        <Button
          type="submit"
          variant="secondary"
          className="h-12 w-full rounded-2xl"
        >
          <LogOut aria-hidden className="size-4" /> Cerrar sesión
        </Button>
      </form>
    </MemberPage>
  );
}
