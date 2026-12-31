"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Fills the app with the player using page layout, so it works on iPhone too.
 * Where the browser supports real fullscreen, that is requested as well.
 */
export function useBigScreen() {
  const [big, setBig] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const open = () => {
    setBig(true);
    // An extra history entry lets the Back button close the big screen.
    window.history.pushState({ ...window.history.state, big: true }, "");
    try { void box.current?.requestFullscreen?.()?.catch(() => {}); } catch {}
  };
  const close = useCallback(() => {
    if (window.history.state?.big) window.history.back();
    else setBig(false);
  }, []);

  useEffect(() => {
    if (!big) return;
    const done = () => setBig(false);
    const onKey = (e: KeyboardEvent) => {
      // Escape, and the Back key on LG (461) and Samsung (10009) remotes.
      if (e.key === "Escape" || e.keyCode === 461 || e.keyCode === 10009) { e.preventDefault(); close(); }
    };
    const onFullscreen = () => { if (!document.fullscreenElement) close(); };
    document.body.style.overflow = "hidden";
    window.addEventListener("popstate", done);
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("popstate", done);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFullscreen);
      try { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); } catch {}
      opener.current?.focus();
    };
  }, [big, close]);

  return { big, open, close, box, opener };
}

/** Stops the screen dimming while a match is playing, where the browser allows it. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: { release(): Promise<void> } | undefined;
    let stopped = false;
    const request = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen")
        .then((l) => { if (stopped) void l.release(); else lock = l; })
        .catch(() => {});
    };
    request();
    // The lock is dropped when the app is hidden, so ask again on return.
    document.addEventListener("visibilitychange", request);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release().catch(() => {});
    };
  }, [active]);
}
