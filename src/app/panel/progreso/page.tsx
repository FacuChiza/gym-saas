import { TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { byExercise, loadLogs, logLabel } from "@/lib/progress";
import { getViewedMember } from "@/lib/viewed-member";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";
import { deleteWorkoutLog } from "./actions";

export const metadata: Metadata = { title: "Mi progreso" };

export default async function ProgressPage() {
  const session = await requireMember();
  const member = await getViewedMember(session);
  const groups = member ? byExercise(await loadLogs(member.id)) : [];

  return (
    <MemberPage title="Mi progreso" icon={TrendingUp}>
      {groups.length === 0 ? (
        <ComingSoon>
          Anotá el peso que usás en cada ejercicio desde{" "}
          <Link href="/panel/rutina" className="underline">
            Mi rutina
          </Link>{" "}
          y acá vas a ver cómo vas subiendo.
        </ComingSoon>
      ) : (
        <div className="mx-auto grid max-w-md gap-4">
          {groups.map((list) => {
            const latest = list[0];
            const chrono = list.slice(0, 12).reverse();
            const weights = chrono.map((l) => l.weight ?? 0);
            const max = Math.max(1, ...weights);
            const best = Math.max(...list.map((l) => l.weight ?? 0));
            const first = chrono.find((l) => l.weight !== null)?.weight ?? null;
            const diff =
              first !== null && latest.weight !== null
                ? latest.weight - first
                : null;
            return (
              <section
                key={latest.exerciseName}
                className="rounded-3xl bg-surface p-5 shadow-1"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="truncate font-semibold">
                    {latest.exerciseName}
                  </h2>
                  {diff !== null && diff !== 0 ? (
                    <span
                      className={`text-sm font-semibold ${diff > 0 ? "text-success" : "text-muted"}`}
                    >
                      {diff > 0 ? "+" : ""}
                      {String(diff).replace(".", ",")} kg
                    </span>
                  ) : null}
                </div>
                <p className="text-2xl font-bold tabular-nums">
                  {logLabel(latest)}
                </p>
                <p className="text-xs text-muted">
                  Última vez {formatDate(latest.loggedOn)}
                  {best > 0
                    ? ` · Mejor marca ${String(best).replace(".", ",")} kg`
                    : ""}
                </p>
                {chrono.some((l) => l.weight !== null) && chrono.length > 1 ? (
                  <div
                    className="mt-4 flex h-16 items-end gap-1"
                    role="img"
                    aria-label={`Peso en las últimas ${chrono.length} veces: ${chrono.map((l) => l.weight ?? 0).join(", ")} kg`}
                  >
                    {chrono.map((l) => (
                      <div
                        key={l.id}
                        title={`${formatDate(l.loggedOn)}: ${logLabel(l)}`}
                        className="flex-1 rounded-t-[4px] bg-brand"
                        style={{
                          height: `${Math.max(4, ((l.weight ?? 0) / max) * 100)}%`,
                        }}
                      />
                    ))}
                  </div>
                ) : null}
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm text-muted">
                    Historial ({list.length})
                  </summary>
                  <ul className="mt-2 divide-y divide-border text-sm">
                    {list.map((l) => (
                      <li key={l.id} className="flex items-center gap-2 py-1.5">
                        <span className="w-20 text-muted tabular-nums">
                          {formatDate(l.loggedOn)}
                        </span>
                        <span className="flex-1 tabular-nums">
                          {logLabel(l)}
                        </span>
                        {session.realRole === "member" ? (
                          <form action={deleteWorkoutLog.bind(null, l.id)}>
                            <button
                              type="submit"
                              className="text-xs text-muted underline"
                            >
                              Borrar
                            </button>
                          </form>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </details>
              </section>
            );
          })}
        </div>
      )}
    </MemberPage>
  );
}
