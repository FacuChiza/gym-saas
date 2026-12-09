import { Kpi } from "@/components/charts";
import type { Session } from "@/lib/auth";
import { todayAR } from "@/lib/format";
import {
  AlertList,
  AtRiskList,
  HeatmapPanel,
  PlansPanel,
  StatusPanel,
  splitAlerts,
} from "./blocks";
import { loadAttendance, loadMembers } from "./data";

export async function TrainerDashboard({ session }: { session: Session }) {
  const { members } = await loadMembers(session);
  const { expiring, expired } = splitAlerts(members);
  const attendance = await loadAttendance(session, members);
  const upToDate = members.filter(
    (m) => m.status === "active" || m.status === "expiring",
  ).length;
  const ym = todayAR().slice(0, 7);
  const newThisMonth = members.filter(
    (m) => m.joinedAt.slice(0, 7) === ym,
  ).length;

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm text-muted">{session.gym.name}</p>
        <h1 className="text-2xl font-semibold">
          Hola, {session.fullName.split(" ")[0] || "hola"}
        </h1>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Socios" value={String(members.length)} />
        <Kpi label="Con la cuota al día" value={String(upToDate)} />
        <Kpi label="Vencen esta semana" value={String(expiring.length)} />
        <Kpi label="Altas este mes" value={String(newThisMonth)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <HeatmapPanel heat={attendance.heat} visits30={attendance.visits30} />
        <AtRiskList members={attendance.atRisk} gymName={session.gym.name} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <StatusPanel members={members} />
        <PlansPanel members={members} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <AlertList
          title="Vencen esta semana"
          members={expiring}
          gymName={session.gym.name}
          href="/panel/socios?estado=expiring"
          empty="Nadie vence en los próximos 7 días."
        />
        <AlertList
          title="Cuotas vencidas"
          members={expired}
          gymName={session.gym.name}
          href="/panel/socios?estado=expired"
          empty="No hay cuotas vencidas."
        />
      </div>
    </div>
  );
}
