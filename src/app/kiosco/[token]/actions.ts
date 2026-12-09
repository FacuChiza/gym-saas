"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type KioskResult =
  | {
      kind: "ok";
      firstName: string;
      status: string;
      paidUntil: string | null;
      repeated: boolean;
    }
  | { kind: "notFound" }
  | { kind: "error" };

export async function kioskCheckIn(
  token: string,
  code: string,
): Promise<KioskResult> {
  const t = z.uuid().safeParse(token);
  const c = z.string().trim().min(4).max(40).safeParse(code);
  if (!t.success || !c.success) return { kind: "notFound" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("kiosk_check_in", {
    p_token: t.data,
    p_code: c.data,
  });
  if (error) return { kind: "error" };
  const row = data?.[0];
  if (!row) return { kind: "notFound" };
  return {
    kind: "ok",
    firstName: row.first_name,
    status: row.status,
    paidUntil: row.paid_until,
    repeated: row.repeated,
  };
}
