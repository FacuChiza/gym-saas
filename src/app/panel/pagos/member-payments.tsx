import { CreditCard, FileText } from "lucide-react";
import Link from "next/link";
import { AccountList, balanceText } from "@/components/account-list";
import { StatusBadge } from "@/components/status-badge";
import { loadAccount } from "@/lib/account";
import type { Session } from "@/lib/auth";
import { daysBetween, formatDate, formatMoney, todayAR } from "@/lib/format";
import { asStatus, METHOD_LABEL } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { getViewedMember } from "@/lib/viewed-member";
import { ComingSoon, MemberPage } from "../_member/member-page";

export async function MemberPayments({ session }: { session: Session }) {
  const member = await getViewedMember(session);
  if (!member) {
    return (
      <MemberPage title="Pagos" icon={CreditCard}>
        <ComingSoon>
          Tu gimnasio todavía no vinculó tu ficha de socio.
        </ComingSoon>
      </MemberPage>
    );
  }
  const supabase = await createClient();
  const [{ data: status }, { data: payments }] = await Promise.all([
    supabase
      .from("member_status")
      .select("status, paid_until")
      .eq("member_id", member.id)
      .maybeSingle(),
    supabase
      .from("payments")
      .select(
        "id, receipt_number, paid_at, period_start, period_end, amount, method, plan_name",
      )
      .eq("member_id", member.id)
      .order("paid_at", { ascending: false }),
  ]);
  const account = await loadAccount(member.id);
  const st = asStatus(status?.status);
  const days = status?.paid_until
    ? daysBetween(todayAR(), status.paid_until)
    : null;

  return (
    <MemberPage title="Pagos" icon={CreditCard}>
      <div className="mx-auto grid max-w-md gap-4">
        <section className="rounded-3xl bg-surface p-5 shadow-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">Tu cuota</p>
            <StatusBadge status={st} />
          </div>
          <p className="mt-2 text-3xl font-bold">
            {days === null
              ? "Sin pagos"
              : days >= 0
                ? `Te quedan ${days} días`
                : `Venció hace ${-days} días`}
          </p>
          <p className="text-sm text-muted">
            {status?.paid_until
              ? `Paga hasta el ${formatDate(status.paid_until)}`
              : "Acercate a recepción para pagar"}
            {member.plans
              ? ` · ${member.plans.name} ${formatMoney(member.plans.price)}`
              : ""}
          </p>
        </section>
        {account.entries.length > 0 ? (
          <section className="rounded-3xl bg-surface p-5 shadow-1">
            <div className="flex items-baseline justify-between">
              <h2 className="font-semibold">Estado de cuenta</h2>
              <p
                className={`text-sm font-semibold ${account.balance > 0 ? "text-danger" : "text-success"}`}
              >
                {balanceText(account.balance)}
              </p>
            </div>
            <p className="mb-2 text-xs text-muted">
              Cargos extra, descuentos y pagos a cuenta.
            </p>
            <AccountList entries={account.entries} />
          </section>
        ) : null}
        <h2 className="mt-2 font-semibold">Cuotas pagadas</h2>
        <ul className="grid gap-2">
          {(payments ?? []).map((p) => (
            <li key={p.id}>
              <Link
                href={`/panel/recibos/${p.id}`}
                className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-1 active:scale-[0.99]"
              >
                <FileText aria-hidden className="size-5 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {formatMoney(p.amount)}
                  </span>
                  <span className="block text-xs text-muted">
                    {formatDate(p.paid_at)} · {METHOD_LABEL[p.method]} ·{" "}
                    {p.plan_name}
                  </span>
                </span>
                <span className="text-xs text-muted">Recibo</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </MemberPage>
  );
}
