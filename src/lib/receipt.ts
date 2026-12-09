import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Recibo con datos del socio. RLS decide quién lo puede ver (dueño o el propio socio). */
export async function getReceipt(paymentId: string, gymId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select(
      "id, receipt_number, paid_at, period_start, period_end, amount, method, plan_name, notes, members(full_name, dni)",
    )
    .eq("id", paymentId)
    .eq("gym_id", gymId)
    .maybeSingle();
  return data;
}
