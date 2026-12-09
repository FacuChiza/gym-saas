import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

/** Las pantallas del socio son solo para socios; el staff vuelve a su panel. */
export async function requireMember() {
  const session = await getSession();
  if (session.role !== "member") redirect("/panel");
  return session;
}
