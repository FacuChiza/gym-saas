import Image from "next/image";
import type { Gym } from "@/lib/auth";
import type { PaymentMethod } from "@/lib/database.types";
import { formatDate, formatMoney } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/members";

type Receipt = {
  receipt_number: number;
  paid_at: string;
  period_start: string;
  period_end: string;
  amount: number;
  method: PaymentMethod;
  plan_name: string;
  notes: string | null;
  members: { full_name: string; dni: string | null } | null;
};

export function ReceiptView({ gym, receipt }: { gym: Gym; receipt: Receipt }) {
  const rows: [string, string][] = [
    ["Socio", receipt.members?.full_name ?? "—"],
    ["DNI", receipt.members?.dni ?? "—"],
    ["Concepto", `Cuota ${receipt.plan_name}`],
    [
      "Período",
      `${formatDate(receipt.period_start)} al ${formatDate(receipt.period_end)}`,
    ],
    ["Medio de pago", METHOD_LABEL[receipt.method]],
    ["Fecha de pago", formatDate(receipt.paid_at)],
  ];
  if (receipt.notes) rows.push(["Nota", receipt.notes]);

  return (
    <article className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-white p-8 text-neutral-900 shadow-2 print:max-w-none print:border-0 print:shadow-none">
      <header className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-5">
        <div className="flex items-center gap-3">
          {gym.logoUrl ? (
            <Image
              src={gym.logoUrl}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-xl object-cover"
            />
          ) : (
            <div
              className="flex size-12 items-center justify-center rounded-xl text-xl font-bold text-white"
              style={{ background: gym.brandColor }}
            >
              {gym.name.charAt(0)}
            </div>
          )}
          <div>
            <p className="text-lg font-bold">{gym.name}</p>
            <p className="text-xs text-neutral-500">Recibo interno de pago</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-500">N°</p>
          <p className="font-mono text-xl font-bold">
            {String(receipt.receipt_number).padStart(6, "0")}
          </p>
        </div>
      </header>
      <dl className="grid gap-2 py-5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-neutral-500">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-baseline justify-between border-t border-neutral-200 pt-5">
        <span className="text-sm text-neutral-500">Total pagado</span>
        <span className="text-3xl font-bold tabular-nums">
          {formatMoney(receipt.amount)}
        </span>
      </div>
      <p className="mt-6 text-center text-xs text-neutral-500">
        Comprobante interno del gimnasio. No válido como factura.
      </p>
    </article>
  );
}
