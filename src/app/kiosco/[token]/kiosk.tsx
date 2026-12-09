"use client";

import { CheckCircle2, Clock, Delete, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { type KioskResult, kioskCheckIn } from "./actions";

const KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "borrar",
  "0",
  "ok",
] as const;
const RESET_MS = 4500;

const LOOK: Record<
  string,
  { bg: string; title: (n: string) => string; icon: typeof CheckCircle2 }
> = {
  active: { bg: "#15803d", title: (n) => `¡Hola, ${n}!`, icon: CheckCircle2 },
  expiring: { bg: "#b45309", title: (n) => `¡Hola, ${n}!`, icon: Clock },
  expired: {
    bg: "#b91c1c",
    title: (n) => `${n}, tu cuota venció`,
    icon: XCircle,
  },
  never_paid: {
    bg: "#b91c1c",
    title: (n) => `${n}, no tenés pagos registrados`,
    icon: XCircle,
  },
};

function day(iso: string | null) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function Kiosk({
  token,
  gymName,
  logoUrl,
  color,
  colorFg,
}: {
  token: string;
  gymName: string;
  logoUrl: string | null;
  color: string;
  colorFg: string;
}) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<KioskResult | null>(null);
  const [pending, start] = useTransition();
  const typed = useRef("");

  const submit = useCallback(
    (value: string) => {
      if (value.replace(/\W/g, "").length < 4) return;
      start(async () => {
        setResult(await kioskCheckIn(token, value));
        setCode("");
      });
    },
    [token],
  );

  useEffect(() => {
    if (!result) return;
    const t = setTimeout(() => setResult(null), RESET_MS);
    return () => clearTimeout(t);
  }, [result]);

  // Teclado físico o lector RFID/QR USB: tipean rápido y terminan con Enter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const v = typed.current || code;
        typed.current = "";
        submit(v);
      } else if (e.key === "Backspace") {
        setCode((c) => c.slice(0, -1));
      } else if (/^[a-z0-9]$/i.test(e.key)) {
        typed.current += e.key;
        if (/\d/.test(e.key)) setCode((c) => (c + e.key).slice(0, 12));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [code, submit]);

  // Que la tablet no se apague.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: {
        request: (t: "screen") => Promise<{ release: () => Promise<void> }>;
      };
    };
    nav.wakeLock
      ?.request("screen")
      .then((l) => {
        lock = l;
      })
      .catch(() => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, []);

  const press = (k: (typeof KEYS)[number]) => {
    if (k === "borrar") setCode((c) => c.slice(0, -1));
    else if (k === "ok") submit(code);
    else setCode((c) => (c + k).slice(0, 12));
  };

  if (result) {
    const look =
      result.kind === "ok"
        ? (LOOK[result.status] ?? LOOK.never_paid)
        : {
            bg: "#374151",
            title: () =>
              result.kind === "notFound" ? "No te encontramos" : "Algo falló",
            icon: XCircle,
          };
    const Icon = look.icon;
    const name = result.kind === "ok" ? result.firstName : "";
    return (
      <main
        className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center text-white"
        style={{ background: look.bg }}
        aria-live="assertive"
      >
        <Icon aria-hidden className="size-32" strokeWidth={1.5} />
        <h1 className="text-5xl font-bold text-balance">{look.title(name)}</h1>
        <p className="text-2xl opacity-90">
          {result.kind === "ok"
            ? result.status === "active"
              ? `Cuota al día hasta el ${day(result.paidUntil)}. ¡Buen entrenamiento!`
              : result.status === "expiring"
                ? `Tu cuota vence el ${day(result.paidUntil)}. Acordate de renovarla.`
                : "Pasá por recepción para ponerte al día."
            : result.kind === "notFound"
              ? "Revisá el DNI o pasá por recepción."
              : "Probá de nuevo o avisá en recepción."}
        </p>
        {result.kind === "ok" && result.repeated ? (
          <p className="opacity-80">Tu ingreso ya estaba registrado.</p>
        ) : null}
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col bg-[#0b0b0c] text-white select-none">
      <header
        className="flex items-center justify-center gap-3 p-5"
        style={{ background: color, color: colorFg }}
      >
        {logoUrl ? (
          // biome-ignore lint/performance/noImgElement: logo del gimnasio desde Storage
          <img
            src={logoUrl}
            alt=""
            className="size-10 rounded-full bg-white object-contain"
          />
        ) : null}
        <p className="text-2xl font-bold">{gymName}</p>
      </header>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
        <div className="text-center">
          <p className="text-xl text-white/70">Ingresá tu DNI</p>
          <p className="mt-3 h-16 rounded-2xl bg-white/10 text-5xl leading-[4rem] font-bold tracking-widest tabular-nums">
            {code || <span className="text-white/25">········</span>}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              disabled={pending}
              onClick={() => press(k)}
              aria-label={k === "borrar" ? "Borrar" : k === "ok" ? "Entrar" : k}
              className={`flex h-20 items-center justify-center rounded-2xl text-3xl font-semibold transition-transform active:scale-95 disabled:opacity-50 ${
                k === "ok" ? "" : "bg-white/10 hover:bg-white/15"
              }`}
              style={
                k === "ok" ? { background: color, color: colorFg } : undefined
              }
            >
              {k === "borrar" ? (
                <Delete aria-hidden className="size-8" />
              ) : k === "ok" ? (
                pending ? (
                  "..."
                ) : (
                  "Entrar"
                )
              ) : (
                k
              )}
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-white/50">
          ¿Tenés llavero? Apoyalo en el lector.
        </p>
      </div>
    </main>
  );
}
