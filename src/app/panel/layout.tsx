import Image from "next/image";
import { Button } from "@/components/ui";
import { getSession, ROLE_LABEL } from "@/lib/auth";
import { brandStyle } from "@/lib/brand";
import { Nav } from "./nav";

export default async function PanelLayout({ children }: LayoutProps<"/panel">) {
  const session = await getSession();
  const { gym } = session;

  if (session.role === "member") {
    return (
      <div
        className="flex h-dvh flex-col overflow-y-auto"
        style={brandStyle(gym.brandColor)}
      >
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-dvh" style={brandStyle(gym.brandColor)}>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          {gym.logoUrl ? (
            <Image
              src={gym.logoUrl}
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-ui object-cover"
            />
          ) : (
            <div className="flex size-9 items-center justify-center rounded-ui bg-brand font-bold text-brand-fg">
              {gym.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{gym.name}</p>
            <p className="truncate text-xs text-muted">
              {session.fullName || session.email} · {ROLE_LABEL[session.role]}
            </p>
          </div>
          <form action="/auth/salir" method="post">
            <Button variant="ghost" type="submit">
              Salir
            </Button>
          </form>
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-2">
          <Nav role={session.role} />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
