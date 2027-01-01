"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const EVERY = 60_000;
const PAGES = /^\/($|watch\/|schedule\/|league\/|team\/|scores\/)/;

/**
 * Quietly re-reads the page's data while it is on screen. Video and filters are left as they are.
 * This only asks our server; how often the data provider is called is set in lib/scores.
 */
export function AutoRefresh() {
  const router = useRouter();
  const path = usePathname();
  const last = useRef(Date.now());
  useEffect(() => {
    if (!PAGES.test(path)) return;
    last.current = Date.now();
    const refresh = () => {
      // Hidden or offline pages wait, which saves data and battery.
      if (document.visibilityState !== "visible" || !navigator.onLine || Date.now() - last.current < EVERY - 1000) return;
      last.current = Date.now();
      router.refresh();
    };
    const timer = setInterval(refresh, EVERY);
    // Catch up at once on returning to the app or getting signal back.
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [path, router]);
  return null;
}
