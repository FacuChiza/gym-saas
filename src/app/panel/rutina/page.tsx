import { ListChecks } from "lucide-react";
import type { Metadata } from "next";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Mi rutina" };

export default async function MiRutinaPage() {
  await requireMember();
  return (
    <MemberPage title="Mi rutina" icon={ListChecks}>
      <ComingSoon>
        Acá vas a ver la rutina que te arme tu entrenador, día por día.
      </ComingSoon>
    </MemberPage>
  );
}
