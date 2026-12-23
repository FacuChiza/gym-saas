import { z } from "zod";
import { MUSCLE_GROUPS } from "@/lib/exercises";

const short = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

export const routineMetaSchema = z.object({
  name: z.string().trim().min(2, "Poné un nombre").max(120),
  goal: short(200),
});

export const routineItemSchema = z.object({
  day: z.coerce.number().int().min(1).max(7),
  exerciseId: z
    .uuid()
    .nullish()
    .transform((v) => v ?? null),
  exerciseName: z.string().trim().min(1, "Falta el ejercicio").max(120),
  sets: short(20),
  reps: short(30),
  load: short(30),
  rest: short(20),
  notes: short(300),
});

export const routineSaveSchema = routineMetaSchema.extend({
  notes: short(1000),
  items: z.array(routineItemSchema).max(200, "Máximo 200 ejercicios"),
});

export type RoutineItemInput = z.input<typeof routineItemSchema>;
export type RoutineSave = z.output<typeof routineSaveSchema>;

export const exerciseSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120),
  muscleGroup: z.enum(MUSCLE_GROUPS as [string, ...string[]], {
    message: "Elegí un grupo muscular",
  }),
  equipment: z
    .string()
    .trim()
    .max(60)
    .transform((v) => v || null),
  level: z
    .string()
    .trim()
    .max(30)
    .transform((v) => v || null),
  instructions: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => v || null),
  videoUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^https:\/\//.test(v),
      "Pegá un link que empiece con https://",
    )
    .transform((v) => v || null),
});
