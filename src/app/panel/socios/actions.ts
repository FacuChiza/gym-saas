"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { type FormState, fieldErrors } from "@/lib/form";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  accountEntrySchema,
  memberSchema,
  paymentSchema,
} from "@/lib/validations/member";

function readMember(formData: FormData) {
  return memberSchema.safeParse({
    fullName: formData.get("fullName"),
    dni: formData.get("dni") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    planId: formData.get("planId") ?? "",
    notes: formData.get("notes") ?? "",
    accessCode: formData.get("accessCode") ?? "",
  });
}

export async function createMember(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner", "reception");
  const parsed = readMember(formData);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .insert({
      gym_id: gym.id,
      full_name: parsed.data.fullName,
      dni: parsed.data.dni,
      phone: parsed.data.phone,
      email: parsed.data.email,
      plan_id: parsed.data.planId,
      notes: parsed.data.notes,
      access_code: parsed.data.accessCode,
    })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505")
      return error.message.includes("access_code")
        ? { fieldErrors: { accessCode: "Ese llavero ya es de otro socio" } }
        : { fieldErrors: { dni: "Ya hay un socio con ese DNI" } };
    return { error: "No pudimos guardar el socio" };
  }
  revalidatePath("/panel/socios");
  redirect(`/panel/socios/${data.id}?nuevo=1`);
}

export async function updateMember(
  memberId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner", "reception");
  const parsed = readMember(formData);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("members")
    .update({
      full_name: parsed.data.fullName,
      dni: parsed.data.dni,
      phone: parsed.data.phone,
      email: parsed.data.email,
      plan_id: parsed.data.planId,
      notes: parsed.data.notes,
      access_code: parsed.data.accessCode,
    })
    .eq("id", memberId)
    .eq("gym_id", gym.id);
  if (error) {
    if (error.code === "23505")
      return error.message.includes("access_code")
        ? { fieldErrors: { accessCode: "Ese llavero ya es de otro socio" } }
        : { fieldErrors: { dni: "Ya hay un socio con ese DNI" } };
    return { error: "No pudimos guardar los cambios" };
  }
  revalidatePath(`/panel/socios/${memberId}`);
  return { ok: "Datos guardados" };
}

export async function registerPayment(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("owner", "reception");
  const parsed = paymentSchema.safeParse({
    memberId: formData.get("memberId"),
    planId: formData.get("planId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    paidAt: formData.get("paidAt"),
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("register_payment", {
    p_member_id: parsed.data.memberId,
    p_plan_id: parsed.data.planId,
    p_amount: parsed.data.amount,
    p_method: parsed.data.method,
    p_paid_at: parsed.data.paidAt,
    ...(parsed.data.notes ? { p_notes: parsed.data.notes } : {}),
  });
  if (error || !data) return { error: "No pudimos registrar el pago" };

  revalidatePath(`/panel/socios/${parsed.data.memberId}`);
  revalidatePath("/panel");
  return {
    ok: `Pago registrado. Recibo N° ${data.receipt_number}.`,
    receiptId: data.id,
  };
}

export async function archiveMember(memberId: string) {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  await supabase
    .from("members")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", memberId)
    .eq("gym_id", gym.id);
  revalidatePath("/panel/socios");
  redirect("/panel/socios");
}

export type AccessState = FormState & { password?: string; email?: string };

function readablePassword() {
  const words = [
    "fuerza",
    "pesas",
    "cardio",
    "remo",
    "salto",
    "core",
    "sprint",
    "banco",
  ];
  return `${words[randomInt(words.length)]}${randomInt(1000, 9999)}`;
}

/** Crea el usuario del socio para que entre a la app con email y una contraseña inicial. */
export async function createMemberAccess(
  memberId: string,
): Promise<AccessState> {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  const { data: member } = await supabase
    .from("members")
    .select("id, full_name, email, user_id")
    .eq("id", memberId)
    .eq("gym_id", gym.id)
    .maybeSingle();
  if (!member) return { error: "Socio no encontrado" };
  if (member.user_id) return { error: "Este socio ya tiene acceso" };
  if (!member.email) return { error: "Cargale un email al socio primero" };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error: "Falta configurar la clave de servicio de Supabase en Vercel",
    };
  }

  const admin = createAdminClient();
  const password = readablePassword();
  const { data, error } = await admin.auth.admin.createUser({
    email: member.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: member.full_name },
  });
  if (error || !data.user) {
    return {
      error:
        error?.code === "email_exists"
          ? "Ese email ya tiene una cuenta"
          : "No pudimos crear el acceso",
    };
  }

  const [{ error: e1 }, { error: e2 }] = await Promise.all([
    supabase
      .from("gym_memberships")
      .insert({ gym_id: gym.id, user_id: data.user.id, role: "member" }),
    supabase
      .from("members")
      .update({ user_id: data.user.id })
      .eq("id", member.id),
  ]);
  if (e1 || e2) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "No pudimos vincular el acceso" };
  }
  revalidatePath(`/panel/socios/${memberId}`);
  return { ok: "Acceso creado", password, email: member.email };
}

export async function addAccountEntry(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { gym } = await requireRole("owner", "reception");
  const parsed = accountEntrySchema.safeParse({
    memberId: formData.get("memberId"),
    kind: formData.get("kind"),
    amount: formData.get("amount"),
    concept: formData.get("concept"),
    method: formData.get("method") ?? "",
    entryDate: formData.get("entryDate"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { error } = await supabase.from("account_entries").insert({
    gym_id: gym.id,
    member_id: parsed.data.memberId,
    kind: parsed.data.kind,
    amount: parsed.data.amount,
    concept: parsed.data.concept,
    method: parsed.data.method,
    entry_date: parsed.data.entryDate,
  });
  if (error) return { error: "No pudimos guardar el movimiento" };
  revalidatePath(`/panel/socios/${parsed.data.memberId}`);
  return { ok: "Movimiento guardado" };
}

export async function deleteAccountEntry(memberId: string, entryId: string) {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  await supabase
    .from("account_entries")
    .delete()
    .eq("id", entryId)
    .eq("gym_id", gym.id);
  revalidatePath(`/panel/socios/${memberId}`);
}
