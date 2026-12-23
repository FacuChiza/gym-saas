import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/,
    "Solo minúsculas, números y guiones (3 a 40)",
  );

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color inválido");

export const whatsappSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, ""))
  .refine(
    (v) => v === "" || /^[0-9]{8,15}$/.test(v),
    "Número inválido. Ej: 5493511234567",
  );

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Ingresá tu nombre"),
  email: z.email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export const createGymSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(80),
  slug: slugSchema,
});

export const brandingSchema = z.object({
  name: z.string().trim().min(2).max(80),
  brandColor: hexColorSchema,
  whatsappPhone: whatsappSchema,
});

export const staffSchema = z.object({
  fullName: z.string().trim().min(2, "Ingresá el nombre"),
  email: z.email("Email inválido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  role: z.enum(["trainer", "reception", "owner"]),
});

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
