import { Eye, FileText, IdCard, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountList, balanceText } from "@/components/account-list";
import { ConfirmButton } from "@/components/confirm-button";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonClass, Card } from "@/components/ui";
import { loadAccount } from "@/lib/account";
import { requireRole } from "@/lib/auth";
import { formatDate, formatMoney, todayAR } from "@/lib/format";
import { asStatus, METHOD_LABEL, whatsappLink } from "@/lib/members";
import { byExercise, loadLogs, logLabel } from "@/lib/progress";
import { siteOrigin } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { viewAsMember } from "../../_view-as/actions";
import { setMemberRoutine } from "../../rutinas/actions";
import { archiveMember, deleteAccountEntry, updateMember } from "../actions";
import { MemberForm } from "../member-form";
import { AccessButton } from "./access-button";
import { AccountForm } from "./account-form";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Ficha del socio" };

export default async function MemberDetailPage({
  params,
}: PageProps<"/panel/socios/[id]">) {
  const session = await requireRole("owner", "trainer", "reception");
  const { id } = await params;
  const supabase = await createClient();
  const isOwner = session.role === "owner";
  const canCharge = isOwner || session.role === "reception";

  const [
    { data: member },
    { data: status },
    { data: plans },
    { data: payments },
  ] = await Promise.all([
    supabase
      .from("members")
      .select(
        "id, full_name, dni, phone, email, plan_id, notes, access_code, joined_at, user_id, card_token, plans(name)",
      )
      .eq("id", id)
      .eq("gym_id", session.gym.id)
      .maybeSingle(),
    supabase
      .from("member_status")
      .select("status, paid_until")
      .eq("member_id", id)
      .maybeSingle(),
    supabase
      .from("plans")
      .select("id, name, price")
      .eq("gym_id", session.gym.id)
      .eq("active", true)
      .order("price", { ascending: false }),
    canCharge
      ? supabase
          .from("payments")
          .select(
            "id, receipt_number, paid_at, period_start, period_end, amount, method, plan_name",
          )
          .eq("member_id", id)
          .order("paid_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);
  if (!member) notFound();

  const st = asStatus(status?.status);
  const first = member.full_name.split(" ")[0];
  const total = (payments ?? []).reduce((s, p) => s + p.amount, 0);
  const origin = await siteOrigin();
  const account = canCharge
    ? await loadAccount(member.id)
    : { entries: [], balance: 0 };
  const progress =
    session.role === "reception"
      ? []
      : byExercise(await loadLogs(member.id, 200)).slice(0, 8);
  const [{ data: routines }, { data: assignment }] = await Promise.all([
    supabase
      .from("routines")
      .select("id, name")
      .eq("gym_id", session.gym.id)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("routine_assignments")
      .select("routine_id")
      .eq("member_id", id)
      .maybeSingle(),
  ]);

  return (
    <div className="grid gap-5">
      <div>
        <Link href="/panel/socios" className="text-sm text-muted hover:text-fg">
          ← Socios
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{member.full_name}</h1>
          <StatusBadge status={st} />
        </div>
        <p className="text-sm text-muted">
          {member.plans?.name ?? "Sin plan"} · Socio desde{" "}
          {formatDate(member.joined_at)} ·{" "}
          {status?.paid_until
            ? `Pago hasta ${formatDate(status.paid_until)}`
            : "Sin pagos"}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {member.phone ? (
          <a
            href={whatsappLink(
              member.phone,
              `Hola ${first}! Te escribimos de ${session.gym.name}.`,
            )}
            target="_blank"
            rel="noopener"
            className={buttonClass("secondary")}
          >
            <MessageCircle aria-hidden className="size-4" /> WhatsApp
          </a>
        ) : null}
        <Link
          href={`/carnet/${member.card_token}`}
          className={buttonClass("secondary")}
          target="_blank"
        >
          <IdCard aria-hidden className="size-4" /> Carnet
        </Link>
        {session.realRole === "owner" ? (
          <form action={viewAsMember.bind(null, member.id)}>
            <Button type="submit" variant="secondary">
              <Eye aria-hidden className="size-4" /> Ver la app como este socio
            </Button>
          </form>
        ) : null}
      </div>

      {session.role === "reception" ? null : (
        <Card>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">Rutina</h2>
            {assignment ? (
              <Link
                href={`/panel/rutinas/${assignment.routine_id}`}
                className="text-sm text-muted hover:text-fg hover:underline"
              >
                Ver rutina
              </Link>
            ) : null}
          </div>
          {(routines ?? []).length === 0 ? (
            <p className="text-sm text-muted">
              Todavía no hay rutinas.{" "}
              <Link href="/panel/rutinas/nueva" className="underline">
                Crear una
              </Link>
            </p>
          ) : (
            <form
              action={setMemberRoutine.bind(null, member.id)}
              className="flex flex-wrap gap-2"
            >
              <select
                name="routineId"
                defaultValue={assignment?.routine_id ?? ""}
                aria-label="Rutina asignada"
                className="h-10 min-w-56 flex-1 rounded-ui border border-border bg-surface px-3 text-sm"
              >
                <option value="">Sin rutina</option>
                {(routines ?? []).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="secondary">
                Guardar
              </Button>
            </form>
          )}
          {progress.length > 0 ? (
            <div className="mt-4 border-t border-border pt-3">
              <h3 className="mb-2 text-sm font-medium">Últimas cargas</h3>
              <ul className="grid gap-1 text-sm sm:grid-cols-2">
                {progress.map((list) => (
                  <li key={list[0].id} className="flex justify-between gap-2">
                    <span className="truncate">{list[0].exerciseName}</span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {logLabel(list[0])} · {formatDate(list[0].loggedOn)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Card>
      )}

      {canCharge ? (
        <Card>
          <h2 className="mb-4 font-semibold">Registrar pago</h2>
          <PaymentForm
            memberId={member.id}
            plans={plans ?? []}
            defaultPlanId={member.plan_id}
            today={todayAR()}
          />
        </Card>
      ) : null}

      {canCharge ? (
        <Card>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">Estado de cuenta</h2>
            <p
              className={`text-sm font-medium ${account.balance > 0 ? "text-danger" : "text-muted"}`}
            >
              {balanceText(account.balance)}
            </p>
          </div>
          <p className="mb-3 text-sm text-muted">
            Las cuotas pagadas ya quedan saldadas. Acá van los cargos extra
            (matrícula, deudas), descuentos y pagos parciales.
          </p>
          {account.entries.length > 0 ? (
            <div className="mb-4">
              <AccountList
                entries={account.entries}
                action={
                  isOwner
                    ? (e) => (
                        <form
                          action={deleteAccountEntry.bind(
                            null,
                            member.id,
                            e.id,
                          )}
                        >
                          <Button
                            type="submit"
                            variant="ghost"
                            className="h-8 px-2 text-xs text-muted"
                            aria-label={`Borrar ${e.concept}`}
                          >
                            Borrar
                          </Button>
                        </form>
                      )
                    : undefined
                }
              />
            </div>
          ) : null}
          <AccountForm memberId={member.id} today={todayAR()} />
        </Card>
      ) : null}

      {canCharge ? (
        <Card className="overflow-hidden p-0">
          <div className="flex items-baseline justify-between px-4 pt-4 pb-2">
            <h2 className="font-semibold">Pagos</h2>
            <p className="text-sm text-muted">
              {payments?.length ?? 0} pagos · {formatMoney(total)} en total
            </p>
          </div>
          {payments && payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="px-4 py-2 font-medium">Recibo</th>
                    <th className="px-4 py-2 font-medium">Fecha</th>
                    <th className="px-4 py-2 font-medium">Período</th>
                    <th className="px-4 py-2 font-medium">Medio</th>
                    <th className="px-4 py-2 text-right font-medium">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2">
                        <Link
                          href={`/panel/recibos/${p.id}`}
                          className="inline-flex items-center gap-1 underline"
                        >
                          <FileText aria-hidden className="size-3.5" /> N°{" "}
                          {p.receipt_number}
                        </Link>
                      </td>
                      <td className="px-4 py-2 tabular-nums">
                        {formatDate(p.paid_at)}
                      </td>
                      <td className="px-4 py-2 tabular-nums text-muted">
                        {formatDate(p.period_start)} al{" "}
                        {formatDate(p.period_end)}
                      </td>
                      <td className="px-4 py-2">{METHOD_LABEL[p.method]}</td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {formatMoney(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-4 pb-4 text-sm text-muted">
              Todavía no tiene pagos.
            </p>
          )}
        </Card>
      ) : null}

      {isOwner ? (
        <Card>
          <h2 className="mb-1 font-semibold">Acceso a la app</h2>
          {member.user_id ? (
            <p className="text-sm text-muted">
              Ya tiene acceso con {member.email}.
            </p>
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">
                Crea su usuario con el email cargado y una contraseña inicial
                que le podés mandar por WhatsApp.
              </p>
              <AccessButton
                memberId={member.id}
                phone={member.phone}
                firstName={first}
                gymName={session.gym.name}
                loginUrl={`${origin}/g/${session.gym.slug}`}
              />
            </>
          )}
        </Card>
      ) : null}

      {canCharge ? (
        <Card>
          <h2 className="mb-4 font-semibold">Datos</h2>
          <MemberForm
            action={updateMember.bind(null, member.id)}
            plans={plans ?? []}
            submitLabel="Guardar cambios"
            values={{
              fullName: member.full_name,
              dni: member.dni,
              phone: member.phone,
              email: member.email,
              planId: member.plan_id,
              notes: member.notes,
              accessCode: member.access_code,
            }}
          />
          {isOwner ? (
            <form
              action={archiveMember.bind(null, member.id)}
              className="mt-6 border-t border-border pt-4"
            >
              <ConfirmButton
                label="Dar de baja (archivar)"
                confirmLabel="Sí, dar de baja"
                warning="Sale de la lista de socios y su carnet deja de valer. Los pagos quedan guardados."
              />
            </form>
          ) : null}
        </Card>
      ) : (
        <Card>
          <h2 className="mb-2 font-semibold">Datos</h2>
          <dl className="grid gap-1 text-sm">
            <div>
              <dt className="inline text-muted">DNI: </dt>
              <dd className="inline">{member.dni ?? "—"}</dd>
            </div>
            <div>
              <dt className="inline text-muted">Notas: </dt>
              <dd className="inline">{member.notes ?? "—"}</dd>
            </div>
          </dl>
        </Card>
      )}
    </div>
  );
}
