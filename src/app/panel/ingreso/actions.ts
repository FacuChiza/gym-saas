"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { asStatus, type MemberStatus } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type CheckInResult =
  | {
      kind: "ok";
      memberId: string;
      name: string;
      planName: string | null;
      status: MemberStatus;
      paidUntil: string | null;
      repeated: boolean;
    }
  | {
      kind: "choose";
      candidates: { id: string; name: string; dni: string | null }[];
    }
  | { kind: "error"; message: string };

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const REPEAT_WINDOW_MS = 60 * 60 * 1000;

/** Registra el ingreso de un socio del gimnasio activo. Si ya entró en la última hora, no duplica. */
export async function checkInMember(memberId: string): Promise<CheckInResult> {
  const session = await requireRole("owner", "trainer", "reception");
  const supabase = await createClient();
  const [{ data: member }, { data: st }, { data: last }] = await Promise.all([
    supabase
      .from("members")
      .select("id, full_name, archived_at, plans(name)")
      .eq("id", memberId)
      .eq("gym_id", session.gym.id)
      .maybeSingle(),
    supabase
      .from("member_status")
      .select("status, paid_until")
      .eq("member_id", memberId)
      .maybeSingle(),
    supabase
      .from("checkins")
      .select("checked_at")
      .eq("member_id", memberId)
      .order("checked_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (!member)
    return { kind: "error", message: "Ese carnet no es de este gimnasio." };
  const status = member.archived_at ? "archived" : asStatus(st?.status);
  const repeated = last
    ? Date.now() - Date.parse(last.checked_at) < REPEAT_WINDOW_MS
    : false;
  if (!repeated) {
    const { error } = await supabase.from("checkins").insert({
      gym_id: session.gym.id,
      member_id: member.id,
      status,
      checked_by: session.userId,
    });
    if (error)
      return { kind: "error", message: "No se pudo registrar el ingreso." };
    revalidatePath("/panel/ingreso");
  }
  return {
    kind: "ok",
    memberId: member.id,
    name: member.full_name,
    planName: member.plans?.name ?? null,
    status,
    paidUntil: st?.paid_until ?? null,
    repeated,
  };
}

/** Acepta lo que lea el escáner (link o código del carnet), un DNI o parte del nombre. */
export async function checkIn(raw: string): Promise<CheckInResult> {
  const session = await requireRole("owner", "trainer", "reception");
  const input = raw.trim();
  if (!input)
    return {
      kind: "error",
      message: "Escaneá el carnet o escribí DNI o nombre.",
    };
  const supabase = await createClient();
  const base = () =>
    supabase
      .from("members")
      .select("id, full_name, dni")
      .eq("gym_id", session.gym.id)
      .is("archived_at", null);

  const token = input.match(UUID)?.[0];
  if (token) {
    const { data } = await supabase
      .from("members")
      .select("id")
      .eq("gym_id", session.gym.id)
      .eq("card_token", token.toLowerCase())
      .maybeSingle();
    if (!data)
      return { kind: "error", message: "Ese carnet no es de este gimnasio." };
    return checkInMember(data.id);
  }

  const digits = input.replace(/\D/g, "");
  if (
    /^\d{6,9}$/.test(digits) &&
    digits.length === input.replace(/[.\s]/g, "").length
  ) {
    const { data } = await base().eq("dni", digits).maybeSingle();
    if (!data)
      return { kind: "error", message: `No hay socios con DNI ${digits}.` };
    return checkInMember(data.id);
  }

  if (input.length < 2)
    return { kind: "error", message: "Escribí al menos 2 letras." };
  const { data } = await base()
    .ilike("full_name", `%${input.replace(/[%_\\]/g, "")}%`)
    .order("full_name")
    .limit(8);
  const list = data ?? [];
  if (list.length === 0)
    return { kind: "error", message: "No encontramos a nadie con ese nombre." };
  if (list.length === 1) return checkInMember(list[0].id);
  return {
    kind: "choose",
    candidates: list.map((m) => ({ id: m.id, name: m.full_name, dni: m.dni })),
  };
}
