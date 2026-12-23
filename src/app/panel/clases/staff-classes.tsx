import Link from "next/link";
import { Badge, Button, Card } from "@/components/ui";
import type { Session } from "@/lib/auth";
import { loadClasses, upcomingSessions } from "@/lib/classes";
import { fetchAll } from "@/lib/fetch-all";
import { formatDate, todayAR, WEEKDAYS } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { cancelBooking, toggleClass } from "./actions";
import { BookForm } from "./book-form";
import { ClassForm } from "./class-form";

export async function StaffClasses({
  session,
  selected,
}: {
  session: Session;
  selected?: string;
}) {
  const canEdit = session.role === "owner" || session.role === "trainer";
  const classes = await loadClasses(session.gym.id);
  const sessions = await upcomingSessions(session.gym.id, classes);
  const today = todayAR();
  const current =
    sessions.find((s) => `${s.id}_${s.date}` === selected) ?? null;

  const supabase = await createClient();
  const [{ data: bookings }, members] = current
    ? await Promise.all([
        supabase
          .from("class_bookings")
          .select("id, member_id, members(full_name)")
          .eq("class_id", current.id)
          .eq("class_date", current.date)
          .order("created_at"),
        fetchAll((a, b) =>
          supabase
            .from("members")
            .select("id, full_name")
            .eq("gym_id", session.gym.id)
            .is("archived_at", null)
            .order("full_name")
            .order("id")
            .range(a, b),
        ),
      ])
    : [{ data: [] }, []];
  const bookedIds = new Set((bookings ?? []).map((b) => b.member_id));

  return (
    <div className="grid gap-5">
      <h1 className="text-2xl font-semibold">Clases</h1>

      <Card className="p-0">
        <h2 className="px-4 pt-4 pb-1 font-semibold">Próximos 7 días</h2>
        {sessions.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted">
            {classes.length === 0
              ? "Todavía no hay clases. Creá la primera abajo."
              : "No hay clases activas en los próximos días."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {sessions.map((s) => {
              const key = `${s.id}_${s.date}`;
              const pct = Math.min(100, (s.booked / s.capacity) * 100);
              return (
                <li key={key}>
                  <Link
                    href={
                      key === selected
                        ? "/panel/clases"
                        : `/panel/clases?ver=${key}`
                    }
                    aria-current={key === selected ? "true" : undefined}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg aria-[current=true]:bg-bg"
                  >
                    <span className="w-28 shrink-0 text-sm capitalize text-muted">
                      {s.date === today
                        ? "Hoy"
                        : formatDate(s.date, {
                            weekday: "short",
                            day: "numeric",
                          })}{" "}
                      · {s.startTime}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {s.name}
                      {s.coach ? (
                        <span className="font-normal text-muted">
                          {" "}
                          · {s.coach}
                        </span>
                      ) : null}
                    </span>
                    <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-border sm:block">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span
                      className={`w-14 text-right text-sm tabular-nums ${s.booked >= s.capacity ? "font-semibold text-danger" : ""}`}
                    >
                      {s.booked}/{s.capacity}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {current ? (
        <Card>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">
              {current.name} ·{" "}
              <span className="capitalize">
                {formatDate(current.date, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </span>{" "}
              {current.startTime}
            </h2>
            <p className="text-sm text-muted">
              {current.booked} de {current.capacity} lugares
            </p>
          </div>
          {(bookings ?? []).length === 0 ? (
            <p className="mb-4 text-sm text-muted">Nadie anotado todavía.</p>
          ) : (
            <ol className="mb-4 divide-y divide-border">
              {(bookings ?? []).map((b, i) => (
                <li key={b.id} className="flex items-center gap-3 py-2 text-sm">
                  <span className="w-6 text-muted tabular-nums">{i + 1}</span>
                  <span className="flex-1">{b.members?.full_name}</span>
                  <form action={cancelBooking.bind(null, b.id)}>
                    <Button
                      type="submit"
                      variant="ghost"
                      className="h-8 px-2 text-xs text-muted"
                    >
                      Sacar
                    </Button>
                  </form>
                </li>
              ))}
            </ol>
          )}
          {current.booked < current.capacity ? (
            <BookForm
              classId={current.id}
              date={current.date}
              members={members
                .filter((m) => !bookedIds.has(m.id))
                .map((m) => ({ id: m.id, name: m.full_name }))}
              label="Anotar"
              className="h-10 rounded-ui bg-brand px-4 text-sm font-medium text-brand-fg disabled:opacity-50"
            />
          ) : (
            <p className="text-sm font-medium text-danger">Clase llena.</p>
          )}
        </Card>
      ) : null}

      {canEdit ? (
        <>
          <Card>
            <h2 className="mb-1 font-semibold">Grilla semanal</h2>
            <p className="mb-4 text-sm text-muted">
              Cada clase se repite todas las semanas. Los socios reservan desde
              la app hasta 7 días antes.
            </p>
            {classes.length > 0 ? (
              <ul className="mb-4 divide-y divide-border">
                {classes.map((c) => (
                  <li
                    key={c.id}
                    className={`flex flex-wrap items-center gap-3 py-2 text-sm ${c.active ? "" : "opacity-60"}`}
                  >
                    <span className="w-24 text-muted">
                      {WEEKDAYS[c.weekday - 1]}
                    </span>
                    <span className="w-12 tabular-nums">{c.startTime}</span>
                    <span className="min-w-0 flex-1 font-medium">
                      {c.name}
                      {c.coach ? (
                        <span className="font-normal text-muted">
                          {" "}
                          · {c.coach}
                        </span>
                      ) : null}
                    </span>
                    <Badge>Cupo {c.capacity}</Badge>
                    <form action={toggleClass.bind(null, c.id, !c.active)}>
                      <Button
                        type="submit"
                        variant="ghost"
                        className="h-8 px-2 text-xs"
                      >
                        {c.active ? "Pausar" : "Activar"}
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
          <Card>
            <h2 className="mb-4 font-semibold">Nueva clase</h2>
            <ClassForm />
          </Card>
        </>
      ) : null}
    </div>
  );
}
