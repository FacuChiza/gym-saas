import "server-only";
import { addDays, isoWeekday, todayAR } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type GymClass = {
  id: string;
  name: string;
  coach: string | null;
  weekday: number;
  startTime: string;
  durationMin: number;
  capacity: number;
  active: boolean;
};

export type Session = GymClass & { date: string; booked: number };

export const DAYS_AHEAD = 7;

export async function loadClasses(gymId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("gym_classes")
    .select(
      "id, name, coach, weekday, start_time, duration_min, capacity, active",
    )
    .eq("gym_id", gymId)
    .order("weekday")
    .order("start_time");
  return (data ?? []).map(
    (c): GymClass => ({
      id: c.id,
      name: c.name,
      coach: c.coach,
      weekday: c.weekday,
      startTime: c.start_time.slice(0, 5),
      durationMin: c.duration_min,
      capacity: c.capacity,
      active: c.active,
    }),
  );
}

/** Próximas clases (hoy y los siguientes días) con lugares ocupados. */
export async function upcomingSessions(gymId: string, classes: GymClass[]) {
  const today = todayAR();
  const last = addDays(today, DAYS_AHEAD - 1);
  const supabase = await createClient();
  const { data: occ } = await supabase.rpc("class_occupancy", {
    p_gym_id: gymId,
    p_from: today,
    p_to: last,
  });
  const booked = new Map(
    (occ ?? []).map((o) => [`${o.class_id}|${o.class_date}`, Number(o.booked)]),
  );
  const out: Session[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(today, i);
    const wd = isoWeekday(date);
    for (const c of classes) {
      if (!c.active || c.weekday !== wd) continue;
      out.push({ ...c, date, booked: booked.get(`${c.id}|${date}`) ?? 0 });
    }
  }
  return out;
}

export function bookingError(message: string | undefined, hint?: string) {
  if (hint === "full") return "La clase está llena";
  if (hint === "expired")
    return "Tu cuota está vencida. Renovala para reservar.";
  if (hint === "date") return "Esa fecha no corresponde a la clase";
  return message?.includes("forbidden")
    ? "No tenés permiso para reservar"
    : "No pudimos reservar";
}
