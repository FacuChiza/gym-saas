"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACTIVE_GYM_COOKIE, getSession, VIEW_AS_COOKIE } from "@/lib/auth";

export async function switchGym(formData: FormData) {
  const session = await getSession();
  const id = String(formData.get("gymId") ?? "");
  if (!session.gyms.some((g) => g.id === id)) redirect("/panel");
  const jar = await cookies();
  jar.set(ACTIVE_GYM_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
  });
  jar.delete(VIEW_AS_COOKIE);
  redirect("/panel");
}
