import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { safeNext } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

// Llega desde los mails de Supabase: confirmación de cuenta y recupero de contraseña.
// Soporta el link por defecto (?code=) y el de plantilla propia (?token_hash=&type=).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = safeNext(searchParams.get("next"), "/panel");
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash }))
      .error;
  }

  const target = ok
    ? type === "recovery"
      ? "/nueva-clave"
      : next
    : "/auth/error";
  return NextResponse.redirect(new URL(target, request.url));
}
