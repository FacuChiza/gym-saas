import "server-only";
import { cookies } from "next/headers";
import type { Session } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const DEMO_MEMBER_COOKIE = "socio_demo";

/**
 * Ficha del socio que se está mirando: la propia si es socio, o la que eligió el dueño
 * al usar "Ver como socio" (si no eligió, el primer socio al día).
 */
export async function getViewedMember(session: Session) {
  const supabase = await createClient();
  const base = supabase
    .from("members")
    .select(
      "id, full_name, dni, email, phone, card_token, joined_at, plans(name, price)",
    )
    .eq("gym_id", session.gym.id);

  if (session.realRole === "member") {
    const { data } = await base.eq("user_id", session.userId).maybeSingle();
    return data;
  }

  const chosen = (await cookies()).get(DEMO_MEMBER_COOKIE)?.value;
  if (chosen) {
    const { data } = await base.eq("id", chosen).maybeSingle();
    if (data) return data;
  }
  const { data: active } = await supabase
    .from("member_status")
    .select("member_id")
    .eq("gym_id", session.gym.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();
  if (!active?.member_id) return null;
  const { data } = await base.eq("id", active.member_id).maybeSingle();
  return data;
}
