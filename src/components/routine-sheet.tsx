import type { Gym } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { dayLabel, groupByDay, type RoutineDetail } from "@/lib/routines";

/** Hoja imprimible de la rutina: siempre fondo blanco para que el PDF salga limpio. */
export function RoutineSheet({
  gym,
  routine,
  memberName,
}: {
  gym: Gym;
  routine: RoutineDetail;
  memberName?: string;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl rounded-ui bg-white p-8 text-[#111827] shadow-2 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
      <header
        className="flex items-start justify-between gap-4 border-b-4 pb-4"
        style={{ borderColor: gym.brandColor }}
      >
        <div>
          <p
            className="text-sm font-semibold uppercase tracking-wide"
            style={{ color: gym.brandColor }}
          >
            {gym.name}
          </p>
          <h1 className="text-2xl font-bold">{routine.name}</h1>
          {routine.goal ? (
            <p className="text-sm text-[#4b5563]">{routine.goal}</p>
          ) : null}
        </div>
        <div className="text-right text-xs text-[#4b5563]">
          {memberName ? (
            <p className="font-medium text-[#111827]">{memberName}</p>
          ) : null}
          <p>Actualizada {formatDate(routine.updatedAt)}</p>
        </div>
      </header>
      {routine.notes ? <p className="mt-4 text-sm">{routine.notes}</p> : null}
      {groupByDay(routine.items).map(([day, items]) => (
        <section key={day} className="mt-6 break-inside-avoid">
          <h2 className="mb-2 font-bold">{dayLabel(day)}</h2>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-[#4b5563]">
                <th className="border-b border-[#d1d5db] py-1.5 pr-2 font-medium">
                  Ejercicio
                </th>
                <th className="border-b border-[#d1d5db] px-2 py-1.5 font-medium">
                  Series
                </th>
                <th className="border-b border-[#d1d5db] px-2 py-1.5 font-medium">
                  Reps
                </th>
                <th className="border-b border-[#d1d5db] px-2 py-1.5 font-medium">
                  Carga
                </th>
                <th className="border-b border-[#d1d5db] px-2 py-1.5 font-medium">
                  Descanso
                </th>
                <th className="border-b border-[#d1d5db] py-1.5 pl-2 font-medium">
                  Notas
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="align-top">
                  <td className="border-b border-[#e5e7eb] py-1.5 pr-2 font-medium">
                    {i.exerciseName}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-2 py-1.5 tabular-nums">
                    {i.sets}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-2 py-1.5 tabular-nums">
                    {i.reps}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-2 py-1.5">
                    {i.load}
                  </td>
                  <td className="border-b border-[#e5e7eb] px-2 py-1.5">
                    {i.rest}
                  </td>
                  <td className="border-b border-[#e5e7eb] py-1.5 pl-2 text-[#4b5563]">
                    {i.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </article>
  );
}
