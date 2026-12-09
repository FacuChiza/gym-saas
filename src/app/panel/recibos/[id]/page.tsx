import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { ReceiptView } from "@/components/receipt";
import { getSession } from "@/lib/auth";
import { getReceipt } from "@/lib/receipt";

export const metadata: Metadata = { title: "Recibo" };

export default async function ReceiptPage({
  params,
}: PageProps<"/panel/recibos/[id]">) {
  const session = await getSession();
  const receipt = await getReceipt((await params).id, session.gym.id);
  if (!receipt) notFound();

  return (
    <div className="grid gap-5 p-4 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/panel/pagos" className="text-sm text-muted hover:text-fg">
          ← Pagos
        </Link>
        <PrintButton />
      </div>
      <ReceiptView gym={session.gym} receipt={receipt} />
    </div>
  );
}
