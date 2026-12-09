import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Card } from "@/components/ui";
import { brandStyle } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "../../(auth)/login/login-form";

const getBranding = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("gym_branding", { p_slug: slug });
  return data?.[0] ?? null;
});

export async function generateMetadata({
  params,
}: PageProps<"/g/[slug]">): Promise<Metadata> {
  const gym = await getBranding((await params).slug);
  return { title: gym ? `Ingresar a ${gym.name}` : "Gimnasio no encontrado" };
}

export default async function GymLoginPage({ params }: PageProps<"/g/[slug]">) {
  const gym = await getBranding((await params).slug);
  if (!gym) notFound();

  return (
    <main
      className="flex min-h-dvh items-center justify-center p-4"
      style={brandStyle(gym.brand_color)}
    >
      <Card className="w-full max-w-sm border-t-4 border-t-brand">
        <div className="mb-6 flex items-center gap-3">
          {gym.logo_url ? (
            <Image
              src={gym.logo_url}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-ui object-cover"
            />
          ) : (
            <div className="flex size-12 items-center justify-center rounded-ui bg-brand text-lg font-bold text-brand-fg">
              {gym.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-xl font-semibold">{gym.name}</h1>
            <p className="text-sm text-muted">
              Ingresá con el usuario que te dio el gimnasio.
            </p>
          </div>
        </div>
        <LoginForm next="/panel" />
      </Card>
    </main>
  );
}
