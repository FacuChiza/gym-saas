import type { ReactNode } from "react";
import { type AccountEntry, ENTRY_LABEL, entrySign } from "@/lib/account";
import { formatDate, formatMoney } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/members";

export function balanceText(balance: number) {
  if (balance > 0) return `Debe ${formatMoney(balance)}`;
  if (balance < 0) return `A favor ${formatMoney(-balance)}`;
  return "Al día";
}

/** Movimientos del estado de cuenta. `action` permite agregar un botón por fila (ej. borrar). */
export function AccountList({
  entries,
  action,
}: {
  entries: AccountEntry[];
  action?: (entry: AccountEntry) => ReactNode;
}) {
  return (
    <ul className="divide-y divide-border">
      {entries.map((e) => (
        <li key={e.id} className="flex items-center gap-3 py-2.5 text-sm">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{e.concept}</p>
            <p className="text-xs text-muted">
              {formatDate(e.entryDate)} · {ENTRY_LABEL[e.kind]}
              {e.method ? ` · ${METHOD_LABEL[e.method]}` : ""}
            </p>
          </div>
          <span
            className={`tabular-nums font-medium ${entrySign(e.kind) > 0 ? "text-danger" : "text-success"}`}
          >
            {entrySign(e.kind) > 0 ? "+" : "−"}
            {formatMoney(e.amount)}
          </span>
          {action ? action(e) : null}
        </li>
      ))}
    </ul>
  );
}
