import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { GymRole } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export const ACTIVE_GYM_COOKIE = "gym_activo";
/** Solo para dueños: ver la app como entrenador o socio sin cambiar de cuenta. */
export const VIEW_AS_COOKIE = "ver_como";

export type Gym = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  brandColor: string;
  whatsappPhone: string | null;
};

export type Session = {
  userId: string;
  email: string;
  fullName: string;
  /** Rol con el que se muestra la app (puede ser simulado por un dueño). */
  role: GymRole;
  /** Rol real en la base de datos. Los permisos de datos (RLS) siempre usan este. */
  realRole: GymRole;
  gym: Gym;
  gyms: { id: string; name: string; role: GymRole }[];
};

export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

/** Usuario logueado con su gimnasio activo. Redirige si falta algo. */
export const getSession = cache(async (): Promise<Session> => {
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const [{ data: memberships }, { data: profile }] = await Promise.all([
    supabase
      .from("gym_memberships")
      .select(
        "role, gyms(id, slug, name, logo_url, brand_color, whatsapp_phone, suspended_at)",
      )
      .eq("user_id", user.id)
      .order("created_at"),
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const rows = (memberships ?? []).flatMap((m) =>
    m.gyms ? [{ role: m.role, gym: m.gyms }] : [],
  );
  if (rows.length === 0) redirect("/onboarding");

  const jar = await cookies();
  const preferred = jar.get(ACTIVE_GYM_COOKIE)?.value;
  const active = rows.find((r) => r.gym.id === preferred) ?? rows[0];
  const viewAs = jar.get(VIEW_AS_COOKIE)?.value;
  const role: GymRole =
    active.role === "owner" &&
    (viewAs === "trainer" || viewAs === "reception" || viewAs === "member")
      ? viewAs
      : active.role;
  if (active.gym.suspended_at) redirect("/suspendido");

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name ?? "",
    role,
    realRole: active.role,
    gym: {
      id: active.gym.id,
      slug: active.gym.slug,
      name: active.gym.name,
      logoUrl: active.gym.logo_url,
      brandColor: active.gym.brand_color,
      whatsappPhone: active.gym.whatsapp_phone,
    },
    gyms: rows.map((r) => ({ id: r.gym.id, name: r.gym.name, role: r.role })),
  };
});

export async function requireRole(...roles: GymRole[]): Promise<Session> {
  const session = await getSession();
  if (!roles.includes(session.role)) redirect("/panel");
  return session;
}

export const ROLE_LABEL: Record<GymRole, string> = {
  owner: "Dueño",
  trainer: "Entrenador",
  reception: "Recepción",
  member: "Socio",
};
