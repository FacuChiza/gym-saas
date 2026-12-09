import type { Metadata } from "next";
import { Badge, Button, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { togglePlan } from "./actions";
import { PlanForm } from "./plan-form";

export const metadata: Metadata = { title: "Planes" };

export default async function PlansPage() {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  const [{ data: plans }, { data: members }] = await Promise.all([
    supabase
      .from("plans")
      .select("id, name, price, duration_days, active")
      .eq("gym_id", gym.id)
      .order("active", { ascending: false })
      .order("price", { ascending: false }),
    supabase
      .from("members")
      .select("plan_id")
      .eq("gym_id", gym.id)
      .is("archived_at", null),
  ]);
  const count = new Map<string, number>();
  for (const m of members ?? [])
    if (m.plan_id) count.set(m.plan_id, (count.get(m.plan_id) ?? 0) + 1);

  return (
    <div className="grid gap-5">
      <h1 className="text-2xl font-semibold">Planes</h1>
      <Card>
        <h2 className="mb-4 font-semibold">Nuevo plan</h2>
        <PlanForm />
      </Card>
      {(plans ?? []).map((p) => (
        <Card key={p.id} className={p.active ? "" : "opacity-60"}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{p.name}</h2>
              <Badge>{count.get(p.id) ?? 0} socios</Badge>
              {p.active ? null : <Badge>Inactivo</Badge>}
            </div>
            <form action={togglePlan.bind(null, p.id, !p.active)}>
              <Button type="submit" variant="ghost">
                {p.active ? "Desactivar" : "Activar"}
              </Button>
            </form>
          </div>
          <PlanForm plan={p} />
        </Card>
      ))}
    </div>
  );
}
