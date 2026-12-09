import { IdCard } from "lucide-react";
import type { Metadata } from "next";
import QRCode from "qrcode";
import { getSession } from "@/lib/auth";
import { darken, readableOn } from "@/lib/brand";
import { formatDate } from "@/lib/format";
import { asStatus } from "@/lib/members";
import { siteOrigin } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { getViewedMember } from "@/lib/viewed-member";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Mi carnet" };

export default async function CardPage() {
  await requireMember();
  const session = await getSession();
  const member = await getViewedMember(session);
  if (!member) {
    return (
      <MemberPage title="Mi carnet" icon={IdCard}>
        <ComingSoon>
          Tu gimnasio todavía no vinculó tu ficha de socio.
        </ComingSoon>
      </MemberPage>
    );
  }

  const supabase = await createClient();
  const { data: status } = await supabase
    .from("member_status")
    .select("status, paid_until")
    .eq("member_id", member.id)
    .maybeSingle();
  const st = asStatus(status?.status);
  const valid = st === "active" || st === "expiring";
  const qr = await QRCode.toString(
    `${await siteOrigin()}/carnet/${member.card_token}`,
    {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
    },
  );
  const from = session.gym.brandColor;
  const to = darken(from, 35);

  return (
    <MemberPage title="Mi carnet" icon={IdCard}>
      <div className="mx-auto grid max-w-sm gap-4">
        <section
          className="overflow-hidden rounded-3xl p-6 shadow-3"
          style={{
            background: `linear-gradient(150deg, ${from}, ${to})`,
            color: readableOn(to),
          }}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-wider opacity-80">
              {session.gym.name}
            </p>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${valid ? "bg-white text-green-700" : "bg-white text-red-700"}`}
            >
              {valid ? "VIGENTE" : "VENCIDO"}
            </span>
          </div>
          <p className="mt-6 text-2xl font-bold leading-tight">
            {member.full_name}
          </p>
          <p className="text-sm opacity-80">
            {member.dni ? `DNI ${member.dni}` : "Socio"}
          </p>
          <div className="mt-6 rounded-2xl bg-white p-4">
            {/* SVG generado en el servidor por la librería qrcode a partir de una URL propia. */}
            <div
              className="mx-auto aspect-square w-full max-w-56 [&_svg]:size-full"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG de qrcode, sin datos de usuario sin escapar
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          </div>
          <div className="mt-5 flex justify-between text-sm">
            <span className="opacity-80">
              {member.plans?.name ?? "Sin plan"}
            </span>
            <span className="font-semibold">
              {status?.paid_until
                ? `Hasta ${formatDate(status.paid_until)}`
                : "Sin pagos"}
            </span>
          </div>
        </section>
        <p className="text-center text-sm text-muted">
          Mostrá este código en recepción al entrar.
        </p>
      </div>
    </MemberPage>
  );
}
