import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kpi } from "@/components/charts";
import { Badge, Button, Card } from "@/components/ui";
import { getUser } from "@/lib/auth";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { setGymSuspended } from "./actions";

export const metadata: Metadata = { title: "Admin de plataforma" };

/** Solo para quien vende el sistema (tabla platform_admins). Al resto le da 404. */
export default async function AdminPage() {
  if (!(await getUser())) notFound();
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_platform_admin");
  if (!isAdmin) notFound();
  const { data } = await supabase.rpc("admin_gyms");
  const gyms = data ?? [];
  const active = gyms.filter((g) => !g.suspended_at);
  const totalMembers = active.reduce((s, g) => s + Number(g.active_members), 0);
  const totalRevenue = active.reduce((s, g) => s + Number(g.revenue_30d), 0);

  return (
    <main className="mx-auto grid max-w-5xl gap-5 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Admin de plataforma</h1>
          <p className="text-sm text-muted">
            Todos los gimnasios que usan el sistema.
          </p>
        </div>
        <Link href="/panel" className="text-sm text-muted hover:text-fg">
          Ir a mi panel →
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi
          label="Gimnasios activos"
          value={formatNumber(active.length)}
          hint={`${gyms.length - active.length} suspendidos`}
        />
        <Kpi
          label="Socios al día"
          value={formatNumber(totalMembers)}
          hint="En gyms activos"
        />
        <Kpi
          label="Cobrado por los gyms"
          value={formatMoney(totalRevenue)}
          hint="Últimos 30 días, registrado en el sistema"
        />
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Gimnasio</th>
                <th className="px-4 py-2 text-right font-medium">Socios</th>
                <th className="px-4 py-2 text-right font-medium">Al día</th>
                <th className="px-4 py-2 text-right font-medium">Staff</th>
                <th className="px-4 py-2 text-right font-medium">
                  Cobrado 30 d
                </th>
                <th className="px-4 py-2 font-medium">Último pago</th>
                <th className="px-4 py-2">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gyms.map((g) => (
                <tr key={g.id} className={g.suspended_at ? "opacity-60" : ""}>
                  <td className="px-4 py-2">
                    <p className="font-medium">
                      {g.name}{" "}
                      {g.suspended_at ? <Badge>Suspendido</Badge> : null}
                    </p>
                    <p className="text-xs text-muted">
                      /g/{g.slug} · alta {formatDate(g.created_at.slice(0, 10))}
                    </p>
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {formatNumber(Number(g.members))}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {formatNumber(Number(g.active_members))}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {formatNumber(Number(g.staff))}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {formatMoney(Number(g.revenue_30d))}
                  </td>
                  <td className="px-4 py-2 tabular-nums text-muted">
                    {formatDate(g.last_payment)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <form
                      action={setGymSuspended.bind(null, g.id, !g.suspended_at)}
                    >
                      <Button
                        type="submit"
                        variant="ghost"
                        className={`h-8 px-2 text-xs ${g.suspended_at ? "" : "text-danger"}`}
                      >
                        {g.suspended_at ? "Reactivar" : "Suspender"}
                      </Button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-muted">
        Suspender bloquea el panel, la app de los socios y el kiosco de ese gym.
        No borra datos: al reactivarlo vuelve todo como estaba.
      </p>
    </main>
  );
}
