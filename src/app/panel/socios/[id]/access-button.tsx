"use client";

import { useState, useTransition } from "react";
import { Alert, Button } from "@/components/ui";
import { whatsappLink } from "@/lib/members";
import { type AccessState, createMemberAccess } from "../actions";

export function AccessButton({
  memberId,
  phone,
  firstName,
  gymName,
  loginUrl,
}: {
  memberId: string;
  phone: string | null;
  firstName: string;
  gymName: string;
  loginUrl: string;
}) {
  const [state, setState] = useState<AccessState>({});
  const [pending, start] = useTransition();

  if (state.password && state.email) {
    const text = `Hola ${firstName}! Ya tenés acceso a la app de ${gymName}.\nEntrá en ${loginUrl}\nUsuario: ${state.email}\nContraseña: ${state.password}\nTe recomendamos cambiarla después.`;
    return (
      <div className="grid gap-3">
        <Alert tone="success">
          Acceso creado. Contraseña inicial:{" "}
          <strong className="font-mono">{state.password}</strong>. No se vuelve
          a mostrar.
        </Alert>
        {phone ? (
          <a
            href={whatsappLink(phone, text)}
            target="_blank"
            rel="noopener"
            className="text-sm font-medium underline"
          >
            Mandársela por WhatsApp
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        onClick={() =>
          start(async () => setState(await createMemberAccess(memberId)))
        }
      >
        {pending ? "Creando…" : "Darle acceso a la app"}
      </Button>
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}
    </div>
  );
}
