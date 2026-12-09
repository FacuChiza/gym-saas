"use client";

import { useState, useTransition } from "react";
import { type CheckInResult, checkInMember } from "@/app/panel/ingreso/actions";

/** Botón para recepción: aparece solo si quien escaneó es staff del gimnasio. */
export function StaffCheckIn({ memberId }: { memberId: string }) {
  const [res, setRes] = useState<CheckInResult | null>(null);
  const [pending, start] = useTransition();
  if (res?.kind === "ok")
    return (
      <p className="rounded-full bg-white/20 px-5 py-3 font-semibold">
        {res.repeated ? "Ya estaba registrado" : "Ingreso registrado"}
      </p>
    );
  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => setRes(await checkInMember(memberId)))}
        className="rounded-full bg-white px-6 py-3 font-semibold text-black shadow-2 disabled:opacity-60"
      >
        {pending ? "Registrando..." : "Registrar ingreso"}
      </button>
      {res?.kind === "error" ? <p className="text-sm">{res.message}</p> : null}
    </div>
  );
}
