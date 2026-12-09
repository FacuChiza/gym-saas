"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { type FormState, fieldErrors } from "@/lib/form";
import { safeNext, siteOrigin } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { signupSchema } from "@/lib/validations/gym";

export type LoginState = FormState & { unconfirmedEmail?: string };

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Completá email y contraseña" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    return {
      error: "Todavía no confirmaste tu email. Revisá tu casilla (y spam).",
      unconfirmedEmail: email,
    };
  }
  if (error) return { error: "Email o contraseña incorrectos" };

  redirect(safeNext(formData.get("next")));
}

export async function resendConfirmation(email: string): Promise<FormState> {
  const parsed = z.email().safeParse(email);
  if (!parsed.success) return { error: "Email inválido" };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
    options: {
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/onboarding`,
    },
  });
  if (error)
    return {
      error: "No pudimos reenviar el mail. Esperá un minuto y probá de nuevo.",
    };
  return { ok: "Listo, te lo reenviamos." };
}

export async function signup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/onboarding`,
    },
  });
  if (error) {
    return {
      error:
        error.code === "user_already_exists"
          ? "Ya existe una cuenta con ese email"
          : error.message,
    };
  }
  // Supabase no avisa si el email ya existía sin confirmar: devuelve un usuario sin identidades.
  if (data.user && data.user.identities?.length === 0) {
    return {
      error:
        "Ya existe una cuenta con ese email. Ingresá o recuperá la contraseña.",
    };
  }
  if (!data.session) {
    return {
      ok: `Te mandamos un mail a ${parsed.data.email}. Tocá el link para activar la cuenta y seguir.`,
    };
  }
  redirect("/onboarding");
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = z
    .email()
    .safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) return { fieldErrors: { email: "Email inválido" } };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/nueva-clave`,
  });
  // Misma respuesta exista o no la cuenta, para no revelar qué emails están registrados.
  return {
    ok: "Si hay una cuenta con ese email, te llega un link para crear una contraseña nueva.",
  };
}

export async function updatePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8)
    return { fieldErrors: { password: "Mínimo 8 caracteres" } };
  if (password !== formData.get("confirm"))
    return { fieldErrors: { confirm: "No coinciden" } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error)
    return { error: "No pudimos cambiar la contraseña. Pedí un link nuevo." };
  redirect("/panel");
}
