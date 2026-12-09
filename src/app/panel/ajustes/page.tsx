import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { BrandingForm } from "./branding-form";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const { gym } = await requireRole("owner");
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
    </div>
  );
}
