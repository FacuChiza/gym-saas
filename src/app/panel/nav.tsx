"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { GymRole } from "@/lib/database.types";

const LINKS: { href: string; label: string; roles: GymRole[] }[] = [
  { href: "/panel", label: "Inicio", roles: ["owner", "trainer"] },
  {
    href: "/panel/ingreso",
    label: "Ingreso",
    roles: ["owner", "trainer", "reception"],
  },
  {
    href: "/panel/socios",
    label: "Socios",
    roles: ["owner", "trainer", "reception"],
  },
  {
    href: "/panel/clases",
    label: "Clases",
    roles: ["owner", "trainer", "reception"],
  },
  { href: "/panel/rutinas", label: "Rutinas", roles: ["owner", "trainer"] },
  {
    href: "/panel/ejercicios",
    label: "Ejercicios",
    roles: ["owner", "trainer"],
  },
  { href: "/panel/pagos", label: "Pagos", roles: ["owner"] },
  { href: "/panel/gastos", label: "Gastos", roles: ["owner"] },
  { href: "/panel/planes", label: "Planes", roles: ["owner"] },
  { href: "/panel/equipo", label: "Equipo", roles: ["owner"] },
  { href: "/panel/ajustes", label: "Ajustes", roles: ["owner"] },
];

export function Nav({ role }: { role: GymRole }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="-mx-1 flex gap-1 overflow-x-auto px-1"
    >
      {LINKS.filter((l) => l.roles.includes(role)).map((l) => {
        const active =
          l.href === "/panel"
            ? pathname === "/panel"
            : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className="shrink-0 rounded-ui px-3 py-2 text-sm font-medium text-muted hover:text-fg aria-[current=page]:bg-brand aria-[current=page]:text-brand-fg"
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
