import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { MemberPayments } from "./member-payments";
import { StaffPayments } from "./staff-payments";

export const metadata: Metadata = { title: "Pagos" };

export default async function PaymentsPage({
  searchParams,
}: PageProps<"/panel/pagos">) {
  const session = await getSession();
  if (session.role === "member") return <MemberPayments session={session} />;
  if (session.role !== "owner") redirect("/panel");
  const { mes } = await searchParams;
  return (
    <StaffPayments
      session={session}
      month={typeof mes === "string" ? mes : undefined}
    />
  );
}
