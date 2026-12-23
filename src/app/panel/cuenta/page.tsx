import { ChevronRight, KeyRound, LogOut, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { balanceText } from "@/components/account-list";
import { Button } from "@/components/ui";
import { loadAccount } from "@/lib/account";
import { formatDate } from "@/lib/format";
import { getViewedMember } from "@/lib/viewed-member";
import { requireMember } from "../_member/guard";
import { MemberPage } from "../_member/member-page";
import { PushToggle } from "./push-toggle";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function CuentaPage() {
  const session = await requireMember();
  const member = await getViewedMember(session);
  const account = member ? await loadAccount(member.id) : null;
  const rows: [string, string][] = [
    ["Nombre", member?.full_name || session.fullName || "Sin cargar"],
    ["Email", session.email],
    ["DNI", member?.dni ?? "Sin cargar"],
    ["Teléfono", member?.phone ?? "Sin cargar"],
    ["Plan", member?.plans?.name ?? "Sin plan"],
    ["Socio desde", member ? formatDate(member.joined_at) : "—"],
  ];
  return (
    <MemberPage title="Mi cuenta" icon={UserRound}>
      <div className="mx-auto grid max-w-md gap-4">
        <dl className="grid grid-cols-2 gap-3">
          {rows.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-surface p-4 shadow-1">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="truncate text-lg font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">
          Para cambiar tus datos, pedíselo a recepción.
        </p>

        {account ? (
          <Link
            href="/panel/pagos"
            className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-1 active:scale-[0.99]"
          >
            <span className="flex-1">
              <span className="block text-sm text-muted">Estado de cuenta</span>
              <span
                className={`block text-lg font-semibold ${account.balance > 0 ? "text-danger" : ""}`}
              >
                {balanceText(account.balance)}
              </span>
            </span>
            <ChevronRight aria-hidden className="size-5 text-muted" />
          </Link>
        ) : null}

        <PushToggle />

        <Link
          href="/nueva-clave"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-1 active:scale-[0.99]"
        >
          <KeyRound aria-hidden className="size-5 text-muted" />
          <span className="flex-1 font-medium">Cambiar contraseña</span>
          <ChevronRight aria-hidden className="size-5 text-muted" />
        </Link>

        <form action="/auth/salir" method="post">
          <Button
            type="submit"
            variant="secondary"
            className="h-12 w-full rounded-2xl"
          >
            <LogOut aria-hidden className="size-4" /> Cerrar sesión
          </Button>
        </form>
      </div>
    </MemberPage>
  );
}
