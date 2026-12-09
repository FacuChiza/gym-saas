import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { readableOn } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";
import { Kiosk } from "./kiosk";

export const metadata: Metadata = {
  title: "Ingreso",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#000000" };

export default async function KioskPage({
  params,
}: PageProps<"/kiosco/[token]">) {
  const token = z.uuid().safeParse((await params).token);
  if (!token.success) notFound();
  const supabase = await createClient();
  const { data } = await supabase.rpc("kiosk_info", { p_token: token.data });
  const gym = data?.[0];
  if (!gym) notFound();
  return (
    <Kiosk
      token={token.data}
      gymName={gym.gym_name}
      logoUrl={gym.logo_url}
      color={gym.brand_color}
      colorFg={readableOn(gym.brand_color)}
    />
  );
}
