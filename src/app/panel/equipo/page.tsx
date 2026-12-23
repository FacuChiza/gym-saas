import type { Metadata } from "next";
import { Badge, Card } from "@/components/ui";
import { ROLE_LABEL, requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StaffForm } from "./staff-form";

export const metadata: Metadata = { title: "Equipo" };

export default async function TeamPage() {
  const { gym, userId } = await requireRole("owner");
  const supabase = await createClient();

  const { data: memberships } = await supabase
    .from("gym_memberships")
    .select("user_id, role, created_at")
    .eq("gym_id", gym.id)
    .in("role", ["owner", "trainer", "reception"])
    .order("created_at");

  const ids = (memberships ?? []).map((m) => m.user_id);
  const { data: profiles } = ids.length
    ? await supabase.from("profiles").select("id, full_name").in("id", ids)
    : { data: [] };
  const names = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Equipo</h1>
      <Card>
        <h2 className="mb-4 font-semibold">Dueños y entrenadores</h2>
        <ul className="divide-y divide-border">
          {(memberships ?? []).map((m) => (
            <li
              key={m.user_id}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span>
                {names.get(m.user_id) || "Sin nombre"}
                {m.user_id === userId ? (
                  <span className="text-muted"> (vos)</span>
                ) : null}
              </span>
              <Badge>{ROLE_LABEL[m.role]}</Badge>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="mb-4 font-semibold">Agregar entrenador</h2>
        <StaffForm />
      </Card>
    </div>
  );
}
