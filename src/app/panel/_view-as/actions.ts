"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, VIEW_AS_COOKIE } from "@/lib/auth";
import type { GymRole } from "@/lib/database.types";

export async function setViewAs(role: GymRole) {
  const session = await getSession();
  if (session.realRole !== "owner") redirect("/panel");
  const jar = await cookies();
  if (role === "owner") jar.delete(VIEW_AS_COOKIE);
  else
    jar.set(VIEW_AS_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      path: "/",
    });
  redirect("/panel");
}
