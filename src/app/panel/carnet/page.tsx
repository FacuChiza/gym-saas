import { IdCard } from "lucide-react";
import type { Metadata } from "next";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Mi carnet" };

export default async function MiCarnetPage() {
  await requireMember();
  return (
    <MemberPage title="Mi carnet" icon={IdCard}>
      <ComingSoon>
        Tu carnet digital con código QR, válido mientras tengas la cuota al día.
      </ComingSoon>
    </MemberPage>
  );
}
