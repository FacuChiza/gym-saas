import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));

export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, ""))
  .refine(
    (v) => v === "" || /^[0-9]{8,15}$/.test(v),
    "Con código de país, ej: 5493511234567",
  )
  .transform((v) => (v === "" ? null : v));

export const dniSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => v === "" || /^[0-9]{6,9}$/.test(v), "DNI inválido")
  .transform((v) => (v === "" ? null : v));

export const memberSchema = z.object({
  fullName: z.string().trim().min(2, "Ingresá nombre y apellido").max(120),
  dni: dniSchema,
  phone: phoneSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => v === "" || z.email().safeParse(v).success, "Email inválido")
    .transform((v) => (v === "" ? null : v)),
  planId: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.uuid().nullable()),
  notes: optionalText,
  accessCode: z
    .string()
    .trim()
    .transform((v) => v.replace(/\W/g, "").toUpperCase())
    .refine(
      (v) => v === "" || /^[A-Z0-9]{4,32}$/.test(v),
      "Entre 4 y 32 letras o números",
    )
    .transform((v) => (v === "" ? null : v)),
});

export const paymentSchema = z.object({
  memberId: z.uuid(),
  planId: z.uuid({ message: "Elegí un plan" }),
  amount: z.coerce.number().int("Sin centavos").min(0, "Monto inválido"),
  method: z.enum(["cash", "transfer", "mercadopago"]),
  paidAt: z.iso.date("Fecha inválida"),
  notes: optionalText,
});

export const planSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(60),
  price: z.coerce.number().int("Sin centavos").min(0, "Precio inválido"),
  durationDays: z.coerce.number().int().min(1).max(366),
});

export const accountEntrySchema = z
  .object({
    memberId: z.uuid(),
    kind: z.enum(["charge", "discount", "payment"]),
    amount: z.coerce
      .number()
      .int("Sin centavos")
      .min(1, "Tiene que ser mayor a 0"),
    concept: z.string().trim().min(2, "Escribí el concepto").max(120),
    method: z
      .enum(["cash", "transfer", "mercadopago", ""])
      .transform((v) => (v === "" ? null : v)),
    entryDate: z.iso.date("Fecha inválida"),
  })
  .refine((d) => d.kind !== "payment" || d.method !== null, {
    message: "Elegí cómo pagó",
    path: ["method"],
  })
  .transform((d) => ({
    ...d,
    method: d.kind === "payment" ? d.method : null,
  }));

export const EXPENSE_CATEGORIES = [
  ["rent", "Alquiler"],
  ["salaries", "Sueldos"],
  ["utilities", "Servicios (luz, agua, internet)"],
  ["equipment", "Equipamiento"],
  ["maintenance", "Mantenimiento y limpieza"],
  ["marketing", "Publicidad"],
  ["taxes", "Impuestos"],
  ["other", "Otros"],
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number][0];

export const expenseSchema = z.object({
  category: z.enum(
    EXPENSE_CATEGORIES.map((c) => c[0]) as [
      ExpenseCategory,
      ...ExpenseCategory[],
    ],
    { message: "Elegí una categoría" },
  ),
  description: optionalText,
  amount: z.coerce.number().int("Sin centavos").min(1, "Monto inválido"),
  spentAt: z.iso.date("Fecha inválida"),
});

export const classSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(60),
  coach: optionalText,
  weekday: z.coerce.number().int().min(1).max(7),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Hora inválida"),
  durationMin: z.coerce.number().int().min(15, "Mínimo 15").max(240),
  capacity: z.coerce.number().int().min(1, "Mínimo 1").max(500),
});

const optionalNumber = (max: number) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(",", "."))
    .refine(
      (v) =>
        v === "" ||
        (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= max),
      "Número inválido",
    )
    .transform((v) => (v === "" ? null : Number(v)));

export const workoutLogSchema = z
  .object({
    exerciseId: z
      .string()
      .transform((v) => (v === "" ? null : v))
      .pipe(z.uuid().nullable()),
    exerciseName: z.string().trim().min(2).max(80),
    weight: optionalNumber(1000),
    reps: optionalNumber(500).refine(
      (v) => v === null || Number.isInteger(v),
      "Sin decimales",
    ),
    sets: optionalNumber(50).refine(
      (v) => v === null || Number.isInteger(v),
      "Sin decimales",
    ),
  })
  .refine((d) => d.weight !== null || d.reps !== null, {
    message: "Anotá el peso o las repeticiones",
    path: ["weight"],
  });
