import "server-only";
import type { AccountEntryKind, PaymentMethod } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export const ENTRY_LABEL: Record<AccountEntryKind, string> = {
  charge: "Cargo",
  discount: "Descuento",
  payment: "Pago a cuenta",
};

export type AccountEntry = {
  id: string;
  kind: AccountEntryKind;
  amount: number;
  concept: string;
  method: PaymentMethod | null;
  entryDate: string;
};

/** Signo con el que el movimiento mueve el saldo (positivo = el socio debe más). */
export const entrySign = (kind: AccountEntryKind) =>
  kind === "charge" ? 1 : -1;

export async function loadAccount(memberId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("account_entries")
    .select("id, kind, amount, concept, method, entry_date")
    .eq("member_id", memberId)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });
  const entries: AccountEntry[] = (data ?? []).map((e) => ({
    id: e.id,
    kind: e.kind,
    amount: e.amount,
    concept: e.concept,
    method: e.method,
    entryDate: e.entry_date,
  }));
  const balance = entries.reduce((s, e) => s + entrySign(e.kind) * e.amount, 0);
  return { entries, balance };
}
