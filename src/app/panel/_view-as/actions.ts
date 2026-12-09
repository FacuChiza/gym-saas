"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, VIEW_AS_COOKIE } from "@/lib/auth";
import type { GymRole } from "@/lib/database.types";
import { DEMO_MEMBER_COOKIE } from "@/lib/viewed-member";

const COOKIE = {
  httpOnly: true,
  sameSite: "lax",
  secure: true,
  path: "/",
} as const;

export async function setViewAs(role: GymRole) {
  const session = await getSession();
  if (session.realRole !== "owner") redirect("/panel");
  const jar = await cookies();
  if (role === "owner") jar.delete(VIEW_AS_COOKIE);
  else jar.set(VIEW_AS_COOKIE, role, COOKIE);
  redirect("/panel");
}

/** El dueño entra a la vista de socio parado en un socio concreto. */
export async function viewAsMember(memberId: string) {
  const session = await getSession();
  if (session.realRole !== "owner") redirect("/panel");
  const jar = await cookies();
  jar.set(VIEW_AS_COOKIE, "member", COOKIE);
  jar.set(DEMO_MEMBER_COOKIE, memberId, COOKIE);
  redirect("/panel");
}
