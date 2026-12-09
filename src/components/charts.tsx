import type { ReactNode } from "react";

export type Datum = {
  key: string;
  label: string;
  value: number;
  display: string;
};

/** Columnas verticales de un solo tono. La última puede marcarse "en curso". */
export function ColumnChart({
  data,
  partialLast = false,
  height = 180,
  caption,
}: {
  data: Datum[];
  partialLast?: boolean;
  height?: number;
  caption: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const peak = data.reduce((a, b) => (b.value > a.value ? b : a), data[0]);
  return (
    <figure className="grid gap-2">
      <div
        className="relative flex items-end gap-1.5 border-b border-border sm:gap-3"
        style={{ height }}
      >
        {data.map((d, i) => {
          const isPartial = partialLast && i === data.length - 1;
          const showValue = d.key === peak?.key || i === data.length - 1;
          return (
            <div
              key={d.key}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
              title={`${d.label}: ${d.display}${isPartial ? " (mes en curso)" : ""}`}
            >
              {showValue ? (
                <span className="mb-1 whitespace-nowrap text-[11px] font-medium tabular-nums text-muted group-hover:text-fg">
                  {d.display}
                </span>
              ) : (
                <span className="mb-1 hidden whitespace-nowrap text-[11px] font-medium tabular-nums group-hover:block">
                  {d.display}
                </span>
              )}
              <div
                className={`w-full max-w-12 rounded-t-[4px] bg-brand transition-opacity group-hover:opacity-80 ${isPartial ? "opacity-45" : ""}`}
                style={{
                  height: `${Math.max(2, (d.value / max) * (height - 22))}px`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 sm:gap-3">
        {data.map((d) => (
          <span
            key={d.key}
            className="flex-1 text-center text-xs capitalize text-muted"
          >
            {d.label}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
      <table className="sr-only">
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th>{d.label}</th>
              <td>{d.display}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Barras horizontales con etiqueta y valor directos. */
export function BarList({
  data,
  footer,
}: {
  data: Datum[];
  footer?: ReactNode;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="grid gap-3">
      {data.map((d) => (
        <div
          key={d.key}
          className="grid gap-1"
          title={`${d.label}: ${d.display}`}
        >
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{d.label}</span>
            <span className="font-medium tabular-nums">{d.display}</span>
          </div>
          <div className="h-2 rounded-full bg-border/60">
            <div
              className="h-2 rounded-full bg-brand"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
      {footer}
    </div>
  );
}

export type Segment = {
  key: string;
  label: string;
  value: number;
  className: string;
  href?: string;
};

/** Barra segmentada parte-de-un-todo, con leyenda que repite etiqueta y número. */
export function SegmentBar({ segments }: { segments: Segment[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className="grid gap-4">
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-[4px]">
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <div
              key={s.key}
              className={s.className}
              style={{ width: `${(s.value / total) * 100}%` }}
              title={`${s.label}: ${s.value} (${Math.round((s.value / total) * 100)}%)`}
            />
          ))}
      </div>
      <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {segments.map((s) => {
          const body = (
            <>
              <span
                aria-hidden
                className={`size-2.5 shrink-0 rounded-sm ${s.className}`}
              />
              <span className="text-muted">{s.label}</span>
              <span className="ml-auto font-medium tabular-nums">
                {s.value}
              </span>
              <span className="w-9 text-right text-xs tabular-nums text-muted">
                {Math.round((s.value / total) * 100)}%
              </span>
            </>
          );
          return (
            <li key={s.key}>
              {s.href ? (
                <a
                  href={s.href}
                  className="flex items-center gap-2 rounded hover:underline"
                >
                  {body}
                </a>
              ) : (
                <span className="flex items-center gap-2">{body}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: ReactNode;
  tone?: "up" | "down" | "neutral";
}) {
  const toneClass =
    tone === "up"
      ? "text-success"
      : tone === "down"
        ? "text-danger"
        : "text-muted";
  return (
    <div className="rounded-ui border border-border bg-surface p-4 shadow-1">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
        {value}
      </p>
      {hint ? <p className={`mt-0.5 text-xs ${toneClass}`}>{hint}</p> : null}
    </div>
  );
}
