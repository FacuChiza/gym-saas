import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { MemberClasses } from "./member-classes";
import { StaffClasses } from "./staff-classes";

export const metadata: Metadata = { title: "Clases" };

export default async function ClassesPage({
  searchParams,
}: PageProps<"/panel/clases">) {
  const session = await getSession();
  if (session.role === "member") return <MemberClasses session={session} />;
  const { ver } = await searchParams;
  return (
    <StaffClasses
      session={session}
      selected={typeof ver === "string" ? ver : undefined}
    />
  );
}
