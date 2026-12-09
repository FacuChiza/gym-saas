import { ExternalLink, RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { Button, buttonClass, Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { siteOrigin } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { rotateKioskToken } from "./actions";
import { BrandingForm } from "./branding-form";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const { gym } = await requireRole("owner");
  const supabase = await createClient();
  const { data } = await supabase
    .from("gyms")
    .select("kiosk_token")
    .eq("id", gym.id)
    .single();
  const kioskUrl = data
    ? `${await siteOrigin()}/kiosco/${data.kiosk_token}`
    : null;
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Ajustes del gimnasio</h1>
      <Card>
        <h2 className="mb-1 font-semibold">Marca</h2>
        <p className="mb-6 text-sm text-muted">
          Tus socios entran en <code>/g/{gym.slug}</code> y ven tu logo y
          colores.
        </p>
        <BrandingForm gym={gym} />
      </Card>
      {kioskUrl ? (
        <Card>
          <h2 className="mb-1 font-semibold">Kiosco de autoingreso</h2>
          <p className="mb-4 text-sm text-muted">
            Abrí este link en una tablet en la entrada. El socio pone su DNI (o
            apoya su llavero en un lector USB) y ve si puede pasar. El ingreso
            queda registrado. No hace falta iniciar sesión, así que no lo
            compartas: si se filtra, generá uno nuevo.
          </p>
          <code className="block rounded-ui bg-bg p-3 text-sm break-all">
            {kioskUrl}
          </code>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={kioskUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary")}
            >
              <ExternalLink aria-hidden className="size-4" /> Abrir kiosco
            </a>
            <form action={rotateKioskToken}>
              <Button variant="ghost">
                <RefreshCw aria-hidden className="size-4" /> Generar link nuevo
              </Button>
            </form>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
