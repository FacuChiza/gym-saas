import { UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@/lib/auth";
import { darken, readableOn } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";
import { memberTiles } from "./tiles";

export async function MemberHome({ session }: { session: Session }) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("gym_classes")
    .select("id", { count: "exact", head: true })
    .eq("gym_id", session.gym.id)
    .eq("active", true);
  const tiles = memberTiles(
    session.gym.whatsappPhone,
    session.gym.name,
    (count ?? 0) > 0,
  );
  const odd = tiles.length % 2 === 1;

  const first = session.fullName.split(" ")[0];
  const { gym } = session;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 px-4 pt-4 pb-1 md:px-5">
        {gym.logoUrl ? (
          <Image
            src={gym.logoUrl}
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-2xl object-cover"
          />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-2xl bg-brand text-lg font-bold text-brand-fg">
            {gym.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-bold">
            {first ? `Hola, ${first}` : "Hola"}
          </p>
          <p className="truncate text-sm text-muted">{gym.name}</p>
        </div>
        <Link
          href="/panel/cuenta"
          aria-label="Mi cuenta"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface shadow-1 active:scale-95"
        >
          <UserRound aria-hidden className="size-5" />
        </Link>
      </header>
      <nav
        aria-label="Menú del socio"
        className="grid min-h-[480px] flex-1 grid-cols-2 gap-3 p-3 md:grid-cols-3 md:gap-4 md:p-4"
        style={{ gridAutoRows: "1fr" }}
      >
        {tiles.map((t, i) => {
          const Icon = t.icon;
          const spanLast = odd && i === tiles.length - 1;
          const className = `group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5 shadow-2 transition-transform active:scale-[0.97] md:p-7 ${
            spanLast ? "col-span-2 md:col-span-1" : ""
          }`;
          const from = darken(gym.brandColor, t.shade);
          const to = darken(gym.brandColor, t.shade + 12);
          const style = {
            background: `linear-gradient(145deg, ${from}, ${to})`,
            color: readableOn(to),
          };
          const content = (
            <>
              <Icon
                aria-hidden
                className="size-10 md:size-14"
                strokeWidth={1.75}
              />
              <Icon
                aria-hidden
                className="pointer-events-none absolute -right-6 -bottom-6 size-36 opacity-10 transition-transform group-hover:scale-110 md:size-48"
                strokeWidth={1.25}
              />
              <span>
                <span className="block text-xl font-bold leading-tight md:text-2xl">
                  {t.label}
                </span>
                <span className="block text-sm opacity-80">{t.hint}</span>
              </span>
            </>
          );
          return t.external ? (
            <a
              key={t.href}
              href={t.href}
              target="_blank"
              rel="noopener"
              className={className}
              style={style}
            >
              {content}
            </a>
          ) : (
            <Link
              key={t.href}
              href={t.href}
              className={className}
              style={style}
            >
              {content}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
