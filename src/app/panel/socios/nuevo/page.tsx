import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createMember } from "../actions";
import { MemberForm } from "../member-form";

export const metadata: Metadata = { title: "Nuevo socio" };

export default async function NewMemberPage() {
  const { gym } = await requireRole("owner", "reception");
  const supabase = await createClient();
  const { data: plans } = await supabase
    .from("plans")
    .select("id, name, price")
    .eq("gym_id", gym.id)
    .eq("active", true)
    .order("price", { ascending: false });

  return (
    <div className="grid gap-5">
      <div>
        <Link href="/panel/socios" className="text-sm text-muted hover:text-fg">
          ← Socios
        </Link>
        <h1 className="text-2xl font-semibold">Nuevo socio</h1>
      </div>
      <Card>
        <MemberForm
          action={createMember}
          plans={plans ?? []}
          submitLabel="Guardar socio"
        />
      </Card>
    </div>
  );
}
