import {
  ChevronRight,
  FileDown,
  ListChecks,
  Printer,
  TrendingUp,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { byExercise, loadLogs, logLabel } from "@/lib/progress";
import { getAssignedRoutineId, getRoutine, groupByDay } from "@/lib/routines";
import { getViewedMember } from "@/lib/viewed-member";
import { requireMember } from "../_member/guard";
import { MemberPage } from "../_member/member-page";
import { LogForm } from "../progreso/log-form";

export const metadata: Metadata = { title: "Mi rutina" };

export default async function MiRutinaPage({
  searchParams,
}: PageProps<"/panel/rutina">) {
  const session = await requireMember();
  const member = await getViewedMember(session);
  const routineId = member ? await getAssignedRoutineId(member.id) : null;
  const routine = routineId ? await getRoutine(routineId) : null;

  if (!routine || routine.items.length === 0) {
    return (
      <MemberPage title="Mi rutina" icon={ListChecks}>
        <div className="mx-auto max-w-md rounded-3xl border border-dashed border-border p-8 text-center">
          <p className="text-lg font-semibold">Todavía no tenés rutina</p>
          <p className="mt-1 text-muted">
            Cuando tu entrenador te asigne una, la vas a ver acá día por día.
          </p>
          <Link
            href="/panel/ejercicios"
            className="mt-4 inline-block font-medium text-brand underline"
          >
            Mientras tanto, mirá los ejercicios
          </Link>
        </div>
      </MemberPage>
    );
  }

  const days = groupByDay(routine.items);
  const { dia } = await searchParams;
  const wanted = Number(typeof dia === "string" ? dia : NaN);
  const [day, items] = days.find(([d]) => d === wanted) ?? days[0];
  const canLog = session.realRole === "member";
  const lastByName = new Map(
    (member ? byExercise(await loadLogs(member.id, 300)) : []).map((list) => [
      list[0].exerciseName.toLowerCase(),
      logLabel(list[0]),
    ]),
  );

  return (
    <MemberPage title="Mi rutina" icon={ListChecks}>
      <div className="mx-auto grid max-w-2xl gap-5">
        <div>
          <h2 className="text-xl font-bold">{routine.name}</h2>
          {routine.goal ? <p className="text-muted">{routine.goal}</p> : null}
          {routine.notes ? (
            <p className="mt-2 rounded-2xl bg-surface p-3 text-sm shadow-1">
              {routine.notes}
            </p>
          ) : null}
        </div>

        <nav
          aria-label="Días"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          {days.map(([d, list]) => (
            <Link
              key={d}
              href={`/panel/rutina?dia=${d}`}
              aria-current={d === day ? "page" : undefined}
              className="grid min-w-20 shrink-0 justify-items-center rounded-2xl border border-border bg-surface px-4 py-2.5 shadow-1 aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
            >
              <span className="text-base font-bold">Día {d}</span>
              <span className="text-xs opacity-80">
                {list.length} ejercicios
              </span>
            </Link>
          ))}
        </nav>

        <ol className="grid gap-3">
          {items.map((it, idx) => {
            const content = (
              <>
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-white">
                  {it.image ? (
                    // biome-ignore lint/performance/noImgElement: imagen estática chica
                    <img
                      src={it.image}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center bg-border/50 text-2xl font-bold text-muted">
                      {idx + 1}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-semibold">
                    {it.exerciseName}
                  </p>
                  {it.sets || it.reps ? (
                    <p className="text-lg font-bold tabular-nums text-brand">
                      {[it.sets, it.reps].filter(Boolean).join(" × ")}
                    </p>
                  ) : null}
                  <p className="text-sm text-muted">
                    {[it.load, it.rest ? `Descanso ${it.rest}` : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {it.notes ? <p className="mt-1 text-sm">{it.notes}</p> : null}
                </div>
                {it.exerciseId ? (
                  <ChevronRight
                    aria-hidden
                    className="size-5 shrink-0 self-center text-muted"
                  />
                ) : null}
              </>
            );
            const last = lastByName.get(it.exerciseName.toLowerCase());
            return (
              <li key={it.id} className="rounded-3xl bg-surface shadow-1">
                {it.exerciseId ? (
                  <Link
                    href={`/panel/ejercicios/${it.exerciseId}`}
                    className="flex gap-4 rounded-3xl p-3"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex gap-4 p-3">{content}</div>
                )}
                <div className="border-t border-border px-3 pt-2 pb-3">
                  {canLog ? (
                    <LogForm
                      exerciseId={it.exerciseId}
                      exerciseName={it.exerciseName}
                      last={last}
                    />
                  ) : (
                    <p className="text-xs text-muted">
                      {last
                        ? `Última carga: ${last}`
                        : "El socio anota acá el peso que usa."}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <Link
          href="/panel/progreso"
          className="flex items-center justify-center gap-2 rounded-2xl bg-brand py-3 font-semibold text-brand-fg shadow-1"
        >
          <TrendingUp aria-hidden className="size-5" /> Mi progreso
        </Link>
        <div className="grid grid-cols-2 gap-3">
          <a
            href={`/panel/rutinas/${routine.id}/excel`}
            className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface py-3 font-medium shadow-1"
          >
            <FileDown aria-hidden className="size-5" /> Excel
          </a>
          <Link
            href={`/panel/rutinas/${routine.id}/imprimir`}
            className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface py-3 font-medium shadow-1"
          >
            <Printer aria-hidden className="size-5" /> PDF
          </Link>
        </div>
      </div>
    </MemberPage>
  );
}
