"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { parseDate, readSheet } from "@/lib/excel";
import { createClient } from "@/lib/supabase/server";
import { dniSchema, phoneSchema } from "@/lib/validations/member";

export type ImportRow = {
  line: number;
  fullName: string;
  dni: string | null;
  phone: string | null;
  email: string | null;
  planId: string | null;
  planName: string | null;
  paidUntil: string | null;
  errors: string[];
};

export type PreviewState = {
  rows?: ImportRow[];
  error?: string;
  done?: string;
};

const HEADERS = {
  fullName: [
    "nombre y apellido",
    "apellido y nombre",
    "nombre",
    "socio",
    "nombre completo",
  ],
  dni: ["dni", "documento", "nro documento"],
  phone: ["telefono", "celular", "whatsapp", "tel"],
  email: ["email", "mail", "correo", "e mail"],
  plan: ["plan", "membresia", "abono"],
  paidUntil: ["pagado hasta", "vence", "vencimiento", "pago hasta", "hasta"],
} as const;

function pick(
  row: Record<string, string | Date | null>,
  keys: readonly string[],
) {
  for (const k of keys)
    if (row[k] !== undefined && row[k] !== null) return row[k];
  return null;
}
const text = (v: string | Date | null) =>
  v instanceof Date ? v.toISOString().slice(0, 10) : (v ?? "").trim();

export async function previewImport(
  _prev: PreviewState,
  formData: FormData,
): Promise<PreviewState> {
  const { gym } = await requireRole("owner");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0)
    return { error: "Elegí un archivo .xlsx o .csv" };
  if (file.size > 2 * 1024 * 1024)
    return { error: "El archivo pesa más de 2 MB" };
  if (!/\.(xlsx|csv)$/i.test(file.name))
    return { error: "Formato no soportado. Usá .xlsx o .csv" };

  let raw: Awaited<ReturnType<typeof readSheet>>;
  try {
    raw = await readSheet(file);
  } catch {
    return { error: "No pudimos leer el archivo. ¿Es un Excel válido?" };
  }
  if (raw.length === 0) return { error: "El archivo no tiene filas" };
  if (raw.length > 2000) return { error: "Máximo 2000 socios por archivo" };

  const supabase = await createClient();
  const [{ data: plans }, { data: existing }] = await Promise.all([
    supabase.from("plans").select("id, name").eq("gym_id", gym.id),
    supabase
      .from("members")
      .select("dni")
      .eq("gym_id", gym.id)
      .not("dni", "is", null),
  ]);
  const planByName = new Map(
    (plans ?? []).map((p) => [p.name.trim().toLowerCase(), p]),
  );
  const taken = new Set((existing ?? []).map((m) => m.dni));
  const seen = new Set<string>();

  const rows: ImportRow[] = raw.map((r, i) => {
    const errors: string[] = [];
    const fullName = text(pick(r, HEADERS.fullName));
    if (fullName.length < 2) errors.push("Falta el nombre");
    if (/borrar esta fila/i.test(fullName)) errors.push("Fila de ejemplo");

    const dniParsed = dniSchema.safeParse(text(pick(r, HEADERS.dni)));
    const dni = dniParsed.success ? dniParsed.data : null;
    if (!dniParsed.success) errors.push("DNI inválido");
    if (dni && taken.has(dni)) errors.push("Ya existe un socio con ese DNI");
    if (dni && seen.has(dni)) errors.push("DNI repetido en el archivo");
    if (dni) seen.add(dni);

    const phoneParsed = phoneSchema.safeParse(text(pick(r, HEADERS.phone)));
    if (!phoneParsed.success) errors.push("Teléfono inválido");

    const emailRaw = text(pick(r, HEADERS.email)).toLowerCase();
    const email =
      emailRaw && z.email().safeParse(emailRaw).success ? emailRaw : null;
    if (emailRaw && !email) errors.push("Email inválido");

    const planName = text(pick(r, HEADERS.plan)) || null;
    const plan = planName ? planByName.get(planName.toLowerCase()) : undefined;
    if (planName && !plan) errors.push(`No existe el plan "${planName}"`);

    const paidRaw = pick(r, HEADERS.paidUntil);
    const paidUntil = parseDate(paidRaw);
    if (paidRaw && !paidUntil) errors.push("Fecha 'pagado hasta' inválida");
    if (paidUntil && !plan)
      errors.push("Para cargar 'pagado hasta' hace falta el plan");

    return {
      line: i + 2,
      fullName,
      dni,
      phone: phoneParsed.success ? phoneParsed.data : null,
      email,
      planId: plan?.id ?? null,
      planName: plan?.name ?? planName,
      paidUntil,
      errors,
    };
  });
  return { rows };
}

const commitSchema = z.array(
  z.object({
    fullName: z.string().min(2).max(120),
    dni: z
      .string()
      .regex(/^[0-9]{6,9}$/)
      .nullable(),
    phone: z
      .string()
      .regex(/^[0-9]{8,15}$/)
      .nullable(),
    email: z.email().nullable(),
    planId: z.uuid().nullable(),
    paidUntil: z.iso.date().nullable(),
  }),
);

export async function commitImport(rows: unknown): Promise<PreviewState> {
  const { gym } = await requireRole("owner");
  const parsed = commitSchema.safeParse(rows);
  if (!parsed.success || parsed.data.length === 0)
    return { error: "No hay filas válidas para importar" };

  const supabase = await createClient();
  const { data: plans } = await supabase
    .from("plans")
    .select("id, price, duration_days")
    .eq("gym_id", gym.id);
  const planById = new Map((plans ?? []).map((p) => [p.id, p]));

  const { data: inserted, error } = await supabase
    .from("members")
    .insert(
      parsed.data.map((r) => ({
        gym_id: gym.id,
        full_name: r.fullName,
        dni: r.dni,
        phone: r.phone,
        email: r.email,
        plan_id: r.planId && planById.has(r.planId) ? r.planId : null,
      })),
    )
    .select("id, dni, full_name");
  if (error || !inserted) {
    return {
      error:
        error?.code === "23505"
          ? "Algún DNI ya existe. Volvé a revisar el archivo."
          : "No pudimos importar",
    };
  }

  // Si vino "pagado hasta", registramos ese último pago para que el estado arranque correcto.
  let payments = 0;
  for (const [i, r] of parsed.data.entries()) {
    const plan = r.planId ? planById.get(r.planId) : undefined;
    if (!r.paidUntil || !plan) continue;
    const start = new Date(`${r.paidUntil}T00:00:00Z`);
    start.setUTCDate(start.getUTCDate() - plan.duration_days + 1);
    const { error: payError } = await supabase.rpc("register_payment", {
      p_member_id: inserted[i].id,
      p_plan_id: plan.id,
      p_amount: plan.price,
      p_method: "cash",
      p_paid_at: start.toISOString().slice(0, 10),
      p_notes: "Importado desde Excel",
    });
    if (!payError) payments++;
  }

  revalidatePath("/panel/socios");
  revalidatePath("/panel");
  return {
    done: `Importamos ${inserted.length} socios${payments ? ` y ${payments} pagos vigentes` : ""}.`,
  };
}
