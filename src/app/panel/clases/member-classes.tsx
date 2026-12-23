import { CalendarDays, Check } from "lucide-react";
import type { Session } from "@/lib/auth";
import { loadClasses, upcomingSessions } from "@/lib/classes";
import { formatDate, todayAR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { getViewedMember } from "@/lib/viewed-member";
import { ComingSoon, MemberPage } from "../_member/member-page";
import { cancelBooking } from "./actions";
import { BookForm } from "./book-form";

export async function MemberClasses({ session }: { session: Session }) {
  const member = await getViewedMember(session);
  const classes = await loadClasses(session.gym.id);
  const sessions = await upcomingSessions(session.gym.id, classes);
  const today = todayAR();

  const supabase = await createClient();
  const { data: mine } = member
    ? await supabase
        .from("class_bookings")
        .select("id, class_id, class_date")
        .eq("member_id", member.id)
        .gte("class_date", today)
    : { data: [] };
  const myBooking = new Map(
    (mine ?? []).map((b) => [`${b.class_id}|${b.class_date}`, b.id]),
  );

  const byDate = new Map<string, typeof sessions>();
  for (const s of sessions)
    byDate.set(s.date, [...(byDate.get(s.date) ?? []), s]);

  return (
    <MemberPage title="Clases" icon={CalendarDays}>
      {sessions.length === 0 ? (
        <ComingSoon>Tu gimnasio todavía no cargó clases con cupo.</ComingSoon>
      ) : (
        <div className="mx-auto grid max-w-md gap-6">
          {[...byDate.entries()].map(([date, list]) => (
            <section key={date}>
              <h2 className="mb-2 font-semibold capitalize">
                {date === today
                  ? "Hoy"
                  : formatDate(date, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
              </h2>
              <ul className="grid gap-2">
                {list.map((s) => {
                  const bookingId = myBooking.get(`${s.id}|${s.date}`);
                  const left = s.capacity - s.booked;
                  return (
                    <li
                      key={`${s.id}${s.date}`}
                      className={`flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-1 ${bookingId ? "ring-2 ring-brand" : ""}`}
                    >
                      <div className="w-14 shrink-0 text-center">
                        <p className="text-lg font-bold tabular-nums">
                          {s.startTime}
                        </p>
                        <p className="text-xs text-muted">
                          {s.durationMin} min
                        </p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{s.name}</p>
                        <p className="text-sm text-muted">
                          {s.coach ? `${s.coach} · ` : ""}
                          {left > 0
                            ? `${left} ${left === 1 ? "lugar" : "lugares"}`
                            : "Sin lugar"}
                        </p>
                      </div>
                      {bookingId ? (
                        <form action={cancelBooking.bind(null, bookingId)}>
                          <span className="mb-1 flex items-center justify-end gap-1 text-sm font-semibold text-brand">
                            <Check aria-hidden className="size-4" /> Anotado
                          </span>
                          <button
                            type="submit"
                            className="text-xs text-muted underline"
                          >
                            Cancelar
                          </button>
                        </form>
                      ) : left > 0 && member ? (
                        <BookForm
                          classId={s.id}
                          date={s.date}
                          memberId={
                            session.realRole === "member"
                              ? undefined
                              : member.id
                          }
                        />
                      ) : (
                        <span className="text-sm font-medium text-muted">
                          Llena
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </MemberPage>
  );
}
