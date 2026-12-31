"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { t } from "@/lib/strings";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};
export const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

export function OfflineBanner() {
  return useOnline() ? null : <p role="status" className="bg-amber-300 px-4 py-2 text-center text-sm text-black">{t.offlineBanner}</p>;
}

export function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.active?.postMessage({
        // Save the first page visited, plus its styles and scripts, for offline use.
        page: location.pathname,
        assets: performance.getEntriesByType("resource").map((e) => e.name).filter((n) => n.includes("/_next/static/")),
      }))
      .catch(() => {});
  }, []);
  return null;
}

interface InstallEvent extends Event { prompt(): Promise<void> }
const KEY = "ftlive-install-dismissed";

export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = localStorage.getItem(KEY) === "1"; } catch {}
    if (dismissed || window.matchMedia("(display-mode: standalone)").matches) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!event && !ios) return null;
  const close = () => {
    setEvent(null); setIos(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  };
  return (
    <div className="sticky bottom-0 border-t border-line bg-card p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <p className="flex-1 text-sm">{ios ? t.iosHint : t.install}</p>
        {event && (
          <button type="button" onClick={() => { void event.prompt().then(close); }} className="min-h-[44px] rounded-lg bg-accent px-4 font-bold text-black">Install</button>
        )}
        <button type="button" onClick={close} className="min-h-[44px] px-3 text-sm text-muted">{t.dismiss}</button>
      </div>
    </div>
  );
}
