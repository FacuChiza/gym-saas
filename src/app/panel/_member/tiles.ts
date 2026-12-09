import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  Dumbbell,
  IdCard,
  ListChecks,
  MessageCircle,
  UserRound,
} from "lucide-react";

export type Tile = {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  /** Mezcla del color de marca con negro (0 = color puro). Da variedad sin salirse de la marca. */
  shade: number;
  external?: boolean;
};

export function memberTiles(
  whatsappPhone: string | null,
  gymName: string,
): Tile[] {
  const tiles: Tile[] = [
    {
      href: "/panel/rutina",
      label: "Mi rutina",
      hint: "Lo que toca hoy",
      icon: ListChecks,
      shade: 0,
    },
    {
      href: "/panel/carnet",
      label: "Mi carnet",
      hint: "Mostralo al entrar",
      icon: IdCard,
      shade: 8,
    },
    {
      href: "/panel/pagos",
      label: "Pagos",
      hint: "Cuota y recibos",
      icon: CreditCard,
      shade: 16,
    },
    {
      href: "/panel/ejercicios",
      label: "Ejercicios",
      hint: "Cómo se hace cada uno",
      icon: Dumbbell,
      shade: 24,
    },
    {
      href: "/panel/cuenta",
      label: "Mi cuenta",
      hint: "Tus datos",
      icon: UserRound,
      shade: 32,
    },
  ];
  if (whatsappPhone) {
    const text = encodeURIComponent(`Hola ${gymName}! `);
    tiles.push({
      href: `https://wa.me/${whatsappPhone}?text=${text}`,
      label: "Escribinos",
      hint: "Por WhatsApp",
      icon: MessageCircle,
      shade: 40,
      external: true,
    });
  }
  return tiles;
}
