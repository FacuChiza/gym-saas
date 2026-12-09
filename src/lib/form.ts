import type { z } from "zod";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: string;
  receiptId?: string;
};

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
