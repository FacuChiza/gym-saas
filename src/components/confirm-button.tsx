"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

/** Botón de submit en dos pasos: el primer toque pide confirmación en el mismo lugar. */
export function ConfirmButton({
  label,
  confirmLabel,
  warning,
  className,
}: {
  label: string;
  confirmLabel: string;
  warning?: string;
  className?: string;
}) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <Button
        type="button"
        variant="ghost"
        className={`text-danger ${className ?? ""}`}
        onClick={() => setArmed(true)}
      >
        {label}
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {warning ? <p className="w-full text-sm text-muted">{warning}</p> : null}
      <Button type="submit" variant="danger">
        {confirmLabel}
      </Button>
      <Button type="button" variant="ghost" onClick={() => setArmed(false)}>
        Cancelar
      </Button>
    </div>
  );
}
