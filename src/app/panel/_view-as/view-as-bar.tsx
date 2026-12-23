import { Eye } from "lucide-react";
import type { GymRole } from "@/lib/database.types";
import { setViewAs } from "./actions";

const OPTIONS: { role: GymRole; label: string }[] = [
  { role: "owner", label: "Dueño" },
  { role: "trainer", label: "Entrenador" },
  { role: "reception", label: "Recepción" },
  { role: "member", label: "Socio" },
];

/** Barra fija para que el dueño recorra la app con cada rol. */
export function ViewAsBar({ current }: { current: GymRole }) {
  return (
    <div className="pointer-events-none fixed print:hidden inset-x-0 bottom-3 z-50 flex justify-center px-3 pb-[env(safe-area-inset-bottom)]">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border bg-surface/95 p-1 shadow-3 backdrop-blur">
        <span className="flex items-center gap-1 px-2 text-xs font-medium text-muted">
          <Eye aria-hidden className="size-3.5" /> Ver como
        </span>
        {OPTIONS.map((o) => (
          <form key={o.role} action={setViewAs.bind(null, o.role)}>
            <button
              type="submit"
              aria-pressed={current === o.role}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-fg aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {o.label}
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
