const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("es-AR");

export const formatMoney = (n: number) => money.format(n);
export const formatNumber = (n: number) => number.format(n);

/** Fechas de Postgres (YYYY-MM-DD) sin corrimiento por zona horaria. */
export function formatDate(
  iso: string | null,
  opts: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  },
) {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", { ...opts, timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

export function monthLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(y, m - 1, 1)))
    .replace(".", "");
}

/** Hoy en Argentina, como YYYY-MM-DD. */
export function todayAR(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
}

export function daysBetween(fromIso: string, toIso: string) {
  return Math.round(
    (Date.parse(toIso.slice(0, 10)) - Date.parse(fromIso.slice(0, 10))) /
      86_400_000,
  );
}

/** Suma meses a un YYYY-MM. */
export function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function formatCompactMoney(n: number) {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  if (a >= 1_000_000)
    return `${sign}$${(a / 1_000_000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
  if (a >= 1_000) return `${sign}$${Math.round(a / 1_000)} mil`;
  return `${sign}${formatMoney(a)}`;
}

/** Suma días a un YYYY-MM-DD. */
export function addDays(iso: string, days: number) {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Día de la semana ISO (1 = lunes ... 7 = domingo) de un YYYY-MM-DD. */
export function isoWeekday(iso: string) {
  const day = new Date(`${iso.slice(0, 10)}T12:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

export const WEEKDAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
