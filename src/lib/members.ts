import type { PaymentMethod } from "@/lib/database.types";

export type MemberStatus =
  | "active"
  | "expiring"
  | "expired"
  | "never_paid"
  | "archived";

export const STATUS_LABEL: Record<MemberStatus, string> = {
  active: "Al día",
  expiring: "Por vencer",
  expired: "Vencido",
  never_paid: "Sin pagos",
  archived: "Archivado",
};

/** Clases de color por estado. Siempre van con texto, nunca color solo. */
export const STATUS_TONE: Record<MemberStatus, string> = {
  active: "bg-success/15 text-success",
  expiring: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  expired: "bg-danger/15 text-danger",
  never_paid: "bg-border text-muted",
  archived: "bg-border text-muted",
};

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  mercadopago: "Mercado Pago",
};

export function asStatus(value: string | null | undefined): MemberStatus {
  return value && value in STATUS_LABEL
    ? (value as MemberStatus)
    : "never_paid";
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function reminderText(
  fullName: string,
  gymName: string,
  status: MemberStatus,
  paidUntil: string | null,
  formatted: string,
) {
  const first = fullName.split(" ")[0];
  if (status === "expired" && paidUntil)
    return `Hola ${first}! Te escribimos de ${gymName}: tu cuota venció el ${formatted}. Cuando puedas, acercate a renovarla. ¡Te esperamos!`;
  return `Hola ${first}! Te recordamos que tu cuota en ${gymName} vence el ${formatted}.`;
}
