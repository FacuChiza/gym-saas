"use client";

import { Bell, BellOff } from "lucide-react";
import { useEffect, useState } from "react";
import { deletePushSubscription, savePushSubscription } from "./actions";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = window.atob(
    (base64 + padding).replace(/-/g, "+").replace(/_/g, "/"),
  );
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

type State =
  | "loading"
  | "unsupported"
  | "ios-install"
  | "off"
  | "on"
  | "denied";

/** Activa los avisos push (vencimiento de cuota, recordatorios). En iPhone exige instalar la app. */
export function PushToggle() {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [sub, setSub] = useState<PushSubscription | null>(null);
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (!key) return setState("unsupported");
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return setState(ios && !standalone ? "ios-install" : "unsupported");
    }
    if (Notification.permission === "denied") return setState("denied");
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => reg.pushManager.getSubscription())
      .then((s) => {
        setSub(s);
        setState(s ? "on" : "off");
      })
      .catch(() => setState("unsupported"));
  }, [key]);

  async function enable() {
    if (!key) return;
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const s = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      const res = await savePushSubscription(JSON.parse(JSON.stringify(s)));
      if ("error" in res) {
        await s.unsubscribe();
        setState("off");
      } else {
        setSub(s);
        setState("on");
      }
    } catch {
      setState(Notification.permission === "denied" ? "denied" : "off");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    if (!sub) return;
    setBusy(true);
    await deletePushSubscription(sub.endpoint);
    await sub.unsubscribe();
    setSub(null);
    setState("off");
    setBusy(false);
  }

  if (state === "loading" || state === "unsupported") return null;

  const text: Record<Exclude<State, "loading" | "unsupported">, string> = {
    "ios-install":
      "Para recibir avisos en iPhone, agregá la app a tu inicio: Compartir y después “Agregar a inicio”.",
    denied:
      "Bloqueaste los avisos. Activalos desde la configuración del navegador.",
    off: "Te avisamos antes de que venza tu cuota.",
    on: "Avisos activados en este teléfono.",
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-1">
      {state === "on" ? (
        <Bell aria-hidden className="size-5 text-brand" />
      ) : (
        <BellOff aria-hidden className="size-5 text-muted" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium">Avisos</p>
        <p className="text-sm text-muted">{text[state]}</p>
      </div>
      {state === "off" || state === "on" ? (
        <button
          type="button"
          disabled={busy}
          onClick={state === "on" ? disable : enable}
          className="h-10 shrink-0 rounded-full bg-brand px-4 text-sm font-medium text-brand-fg disabled:opacity-50"
        >
          {state === "on" ? "Desactivar" : "Activar"}
        </button>
      ) : null}
    </div>
  );
}
