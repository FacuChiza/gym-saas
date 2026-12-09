"use client";

import {
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  ScanLine,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Button, Input } from "@/components/ui";
import type { MemberStatus } from "@/lib/members";
import { type CheckInResult, checkIn, checkInMember } from "./actions";

type Detector = {
  detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
};
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

const LOOK: Record<
  MemberStatus,
  { title: string; bg: string; icon: typeof CheckCircle2 }
> = {
  active: { title: "Puede pasar", bg: "#15803d", icon: CheckCircle2 },
  expiring: { title: "Puede pasar, vence pronto", bg: "#b45309", icon: Clock },
  expired: { title: "Cuota vencida", bg: "#b91c1c", icon: XCircle },
  never_paid: { title: "Sin pagos registrados", bg: "#b91c1c", icon: XCircle },
  archived: { title: "Socio dado de baja", bg: "#4b5563", icon: XCircle },
};

function formatDay(iso: string | null) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function Reception() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const busyRef = useRef(false);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [pending, start] = useTransition();
  const [camera, setCamera] = useState(false);
  const [canScan, setCanScan] = useState(false);

  useEffect(() => {
    setCanScan(
      "BarcodeDetector" in window &&
        Boolean(navigator.mediaDevices?.getUserMedia),
    );
  }, []);

  const run = useCallback(
    (fn: () => Promise<CheckInResult>) => {
      busyRef.current = true;
      start(async () => {
        const res = await fn();
        setResult(res);
        setValue("");
        if (res.kind === "ok") router.refresh();
        busyRef.current = false;
        inputRef.current?.focus();
      });
    },
    [router],
  );

  useEffect(() => {
    if (!result || result.kind === "choose") return;
    const t = setTimeout(() => setResult(null), 7000);
    return () => clearTimeout(t);
  }, [result]);

  const stopCamera = useCallback(() => {
    for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    streamRef.current = null;
    setCamera(false);
  }, []);

  useEffect(() => {
    if (!camera) return;
    let alive = true;
    let lastValue = "";
    let lastAt = 0;
    const Ctor = (window as unknown as { BarcodeDetector: DetectorCtor })
      .BarcodeDetector;
    const detector = new Ctor({ formats: ["qr_code"] });
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        streamRef.current = stream;
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        while (alive) {
          if (
            !busyRef.current &&
            videoRef.current &&
            videoRef.current.readyState >= 2
          ) {
            const codes = await detector
              .detect(videoRef.current)
              .catch(() => []);
            const code = codes[0]?.rawValue;
            if (code && (code !== lastValue || Date.now() - lastAt > 8000)) {
              lastValue = code;
              lastAt = Date.now();
              run(() => checkIn(code));
            }
          }
          await new Promise((r) => setTimeout(r, 350));
        }
      } catch {
        setResult({
          kind: "error",
          message:
            "No pudimos abrir la cámara. Revisá los permisos del navegador.",
        });
        stopCamera();
      }
    })();
    return () => {
      alive = false;
      for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    };
  }, [camera, run, stopCamera]);

  return (
    <div className="grid gap-4">
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const v = value;
          run(() => checkIn(v));
        }}
      >
        <div className="relative min-w-60 flex-1">
          <ScanLine
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted"
          />
          <Input
            ref={inputRef}
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Escaneá el carnet o escribí DNI o nombre"
            aria-label="Carnet, DNI o nombre"
            className="h-14 pl-11 text-lg"
            autoComplete="off"
          />
        </div>
        <Button type="submit" className="h-14 px-6" disabled={pending}>
          {pending ? "Buscando..." : "Registrar"}
        </Button>
        {canScan ? (
          <Button
            type="button"
            variant="secondary"
            className="h-14"
            onClick={() => (camera ? stopCamera() : setCamera(true))}
          >
            {camera ? (
              <CameraOff aria-hidden className="size-5" />
            ) : (
              <Camera aria-hidden className="size-5" />
            )}
            {camera ? "Apagar cámara" : "Usar cámara"}
          </Button>
        ) : null}
      </form>

      {camera ? (
        <div className="overflow-hidden rounded-ui border border-border bg-black">
          <video
            ref={videoRef}
            muted
            playsInline
            className="mx-auto max-h-80 w-full object-contain"
          />
        </div>
      ) : null}

      <div aria-live="assertive">
        {result?.kind === "ok" ? (
          <ResultCard result={result} />
        ) : result?.kind === "error" ? (
          <p className="rounded-ui bg-danger/10 p-4 text-center font-medium text-danger">
            {result.message}
          </p>
        ) : result?.kind === "choose" ? (
          <div className="rounded-ui border border-border bg-surface p-4">
            <p className="mb-2 text-sm text-muted">
              Hay varios. Elegí quién entra:
            </p>
            <ul className="grid gap-1">
              {result.candidates.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="flex w-full justify-between rounded-ui px-3 py-2 text-left hover:bg-bg"
                    onClick={() => run(() => checkInMember(c.id))}
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className="text-sm text-muted">{c.dni ?? ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ResultCard({
  result,
}: {
  result: Extract<CheckInResult, { kind: "ok" }>;
}) {
  const look = LOOK[result.status];
  const Icon = look.icon;
  const until = formatDay(result.paidUntil);
  return (
    <div
      className="flex items-center gap-5 rounded-ui p-6 text-white shadow-2"
      style={{ background: look.bg }}
    >
      <Icon aria-hidden className="size-16 shrink-0" />
      <div className="min-w-0">
        <p className="text-2xl font-bold">{look.title}</p>
        <p className="truncate text-xl">{result.name}</p>
        <p className="opacity-90">
          {[result.planName, until ? `Pago hasta ${until}` : null]
            .filter(Boolean)
            .join(" · ")}
          {result.repeated ? " · Ya había entrado en la última hora" : ""}
        </p>
      </div>
    </div>
  );
}
