import "server-only";
import type { Session } from "@/lib/auth";
import { fetchAll } from "@/lib/fetch-all";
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
  const [members, statuses, { count: trainers }] = await Promise.all([
    fetchAll((a, b) =>
      supabase
        .from("members")
        .select("id, full_name, phone, joined_at, plans(name)")
        .eq("gym_id", session.gym.id)
        .is("archived_at", null)
        .order("id")
        .range(a, b),
    ),
    fetchAll((a, b) =>
      supabase
        .from("member_status")
        .select("member_id, status, paid_until")
        .eq("gym_id", session.gym.id)
        .order("member_id")
        .range(a, b),
    ),
    supabase
      .from("gym_memberships")
      .select("id", { count: "exact", head: true })
      .eq("gym_id", session.gym.id)
      .eq("role", "trainer"),
  ]);
  const byId = new Map(statuses.map((s) => [s.member_id, s]));
  const list: DashMember[] = members.map((m) => {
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

export async function loadAttendance(session: Session, members: DashMember[]) {
  const supabase = await createClient();
  const from = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const [{ data: heat }, last] = await Promise.all([
    supabase.rpc("checkins_heatmap", {
      p_gym_id: session.gym.id,
      p_from: from,
    }),
    fetchAll((a, b) =>
      supabase
        .from("member_last_checkin")
        .select("member_id, last_checkin, visits_30d")
        .eq("gym_id", session.gym.id)
        .order("member_id")
        .range(a, b),
    ),
  ]);
  const byMember = new Map(last.map((l) => [l.member_id, l]));
  const now = Date.now();
  const atRisk = members
    .filter((m) => m.status === "active" || m.status === "expiring")
    .map((m) => {
      const l = byMember.get(m.id);
      const lastAt = l?.last_checkin ?? null;
      const days = lastAt
        ? Math.floor((now - Date.parse(lastAt)) / 86_400_000)
        : null;
      return { ...m, lastCheckin: lastAt, daysAway: days };
    })
    .filter((m) => m.daysAway === null || m.daysAway >= 14)
    .sort((a, b) => (b.daysAway ?? 999) - (a.daysAway ?? 999));
  const visits30 = (last ?? []).reduce(
    (s, l) => s + Number(l.visits_30d ?? 0),
    0,
  );
  return { heat: heat ?? [], atRisk, visits30 };
}
