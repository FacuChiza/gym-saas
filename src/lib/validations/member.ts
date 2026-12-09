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
