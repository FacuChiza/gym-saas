import { ArrowLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function MemberPage({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="bg-brand px-4 pt-3 pb-8 text-brand-fg">
        <Link
          href="/panel"
          className="-ml-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium opacity-90 hover:opacity-100"
        >
          <ArrowLeft aria-hidden className="size-4" /> Inicio
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <Icon aria-hidden className="size-8" strokeWidth={1.75} />
          <h1 className="text-3xl font-bold">{title}</h1>
        </div>
      </div>
      <div className="-mt-4 flex-1 rounded-t-3xl bg-bg px-4 pt-6 pb-10">
        {children}
      </div>
    </div>
  );
}

export function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-dashed border-border p-8 text-center">
      <p className="text-lg font-semibold">Muy pronto</p>
      <p className="mt-1 text-muted">{children}</p>
    </div>
  );
}
