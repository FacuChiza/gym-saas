import { CreditCard } from "lucide-react";
import type { Metadata } from "next";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Pagos" };

export default async function PagosPage() {
  await requireMember();
  return (
    <MemberPage title="Pagos" icon={CreditCard}>
      <ComingSoon>
        Tu cuota, cuándo vence y los recibos de cada pago.
      </ComingSoon>
    </MemberPage>
  );
}
