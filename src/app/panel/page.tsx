import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { OwnerDashboard } from "./_dashboard/owner-dashboard";
import { TrainerDashboard } from "./_dashboard/trainer-dashboard";
import { MemberHome } from "./_member/member-home";

export const metadata: Metadata = { title: "Inicio" };

export default async function PanelHome() {
  const session = await getSession();
  if (session.role === "member") return <MemberHome session={session} />;
  if (session.role === "reception") redirect("/panel/ingreso");
  if (session.role === "trainer") return <TrainerDashboard session={session} />;
  return <OwnerDashboard session={session} />;
}
