import "server-only";
import type { Session } from "@/lib/auth";
import { asStatus, type MemberStatus } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type DashMember = {
  id: string;
  fullName: string;
  phone: string | null;
  planName: string | null;
  joinedAt: string;
  status: MemberStatus;
  paidUntil: string | null;
};

export async function loadMembers(session: Session) {
  const supabase = await createClient();
  const [{ data: members }, { data: statuses }, { count: trainers }] =
    await Promise.all([
      supabase
        .from("members")
        .select("id, full_name, phone, joined_at, plans(name)")
        .eq("gym_id", session.gym.id)
        .is("archived_at", null),
      supabase
        .from("member_status")
        .select("member_id, status, paid_until")
        .eq("gym_id", session.gym.id),
      supabase
        .from("gym_memberships")
        .select("id", { count: "exact", head: true })
        .eq("gym_id", session.gym.id)
        .eq("role", "trainer"),
    ]);
  const byId = new Map((statuses ?? []).map((s) => [s.member_id, s]));
  const list: DashMember[] = (members ?? []).map((m) => {
    const st = byId.get(m.id);
    return {
      id: m.id,
      fullName: m.full_name,
      phone: m.phone,
      planName: m.plans?.name ?? null,
      joinedAt: m.joined_at,
      status: asStatus(st?.status),
      paidUntil: st?.paid_until ?? null,
    };
  });
  return { members: list, trainers: trainers ?? 0 };
}

export function countBy<T>(items: T[], key: (item: T) => string) {
  const map = new Map<string, number>();
  for (const it of items) map.set(key(it), (map.get(key(it)) ?? 0) + 1);
  return map;
}
