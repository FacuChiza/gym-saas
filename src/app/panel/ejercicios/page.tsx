import { Dumbbell } from "lucide-react";
import type { Metadata } from "next";
import { requireMember } from "../_member/guard";
import { ComingSoon, MemberPage } from "../_member/member-page";

export const metadata: Metadata = { title: "Ejercicios" };

export default async function EjerciciosPage() {
  await requireMember();
  return (
    <MemberPage title="Ejercicios" icon={Dumbbell}>
      <ComingSoon>
        Cada ejercicio con su explicación y un ejemplo para hacerlo bien.
      </ComingSoon>
    </MemberPage>
  );
}
