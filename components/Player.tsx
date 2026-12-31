"use client";
import { useEffect, useRef, useState } from "react";
import { useOnline } from "./Pwa";
import { useBigScreen, useWakeLock } from "./useBigScreen";
import { t } from "@/lib/strings";
import type { Source } from "@/lib/types";

export function Player({ sources, title }: { sources: Source[]; title: string }) {
  const up = sources.filter((s) => s.state === "up" && s.embed);
  const [id, setId] = useState(up[0]?.id);
  const [attempt, setAttempt] = useState(0);
  const online = useOnline();
  const current = up.find((s) => s.id === id) ?? up[0];
  const down = sources.filter((s) => s.state !== "up");
  const { big, open, close, box, opener } = useBigScreen();
  const closer = useRef<HTMLButtonElement>(null);
  const playing = online && Boolean(current?.embed);
  useWakeLock(playing);
  useEffect(() => { if (big) closer.current?.focus(); }, [big]);

  // ?source= picks a stream; anything unknown or unavailable falls back to the first working one.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("source");
    if (wanted && up.some((s) => s.id === wanted)) setId(wanted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (next: string) => {
    setId(next);
    setAttempt((n) => n + 1);
    const url = new URL(window.location.href);
    url.searchParams.set("source", next);
    window.history.replaceState(null, "", url);
  };
  const tryAnother = () => {
    const i = up.findIndex((s) => s.id === current?.id);
    const next = up[(i + 1) % up.length];
    if (next) pick(next.id);
  };

  // The iframe keeps its place in the page when the size changes, so the video does not reload.
  return (
    <>
      <div className={`-mx-4 bg-black portrait:sticky portrait:top-0 sm:mx-0 ${big ? "relative z-50 portrait:z-50" : "z-10"}`}>
        <div ref={box} data-big={big} className={big ? "fixed top-0 right-0 bottom-0 left-0 z-50 bg-black" : "relative w-full overflow-hidden pt-[56.25%] sm:rounded-xl"}>
          {!online ? (
            <p className="absolute top-0 right-0 bottom-0 left-0 flex items-center justify-center p-4 text-center">{t.offline}</p>
          ) : current?.embed ? (
            // No sandbox attribute: video players need scripts and fullscreen. Hosts are limited by lib/embed.ts and the CSP.
            <iframe key={`${current.id}-${attempt}`} src={current.embed} title={title} className="absolute top-0 left-0 h-full w-full border-0"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="origin" />
          ) : (
            <p className="absolute top-0 right-0 bottom-0 left-0 flex items-center justify-center p-4 text-center text-muted">{t.noStream}</p>
          )}
          {big && (
            <>
              <button ref={closer} type="button" onClick={close}
                className="absolute right-[calc(0.75rem+env(safe-area-inset-right))] top-[calc(0.75rem+env(safe-area-inset-top))] min-h-[44px] rounded-full border border-white bg-black px-4 font-bold text-white">
                ✕ {t.close}
              </button>
              <p className="pointer-events-none absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 right-4 hidden text-center text-sm text-muted portrait:block">{t.rotate}</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 overflow-x-auto py-1">
        {playing && (
          <button ref={opener} type="button" onClick={open} className="min-h-[44px] shrink-0 rounded-lg bg-accent px-4 font-bold text-black">
            ⛶ {t.bigScreen}
          </button>
        )}
        {up.length > 1 && up.map((s) => (
          <button key={s.id} type="button" aria-pressed={current?.id === s.id} onClick={() => pick(s.id)}
            className="min-h-[44px] shrink-0 rounded-lg border border-line px-4 text-sm font-semibold aria-pressed:border-accent aria-pressed:text-accent">
            {s.label} · {s.quality.toUpperCase()}
          </button>
        ))}
      </div>
      {up.length > 1 && (
        <button type="button" onClick={tryAnother} className="min-h-[44px] text-sm text-muted underline">{t.notPlaying}</button>
      )}
      {down.length > 0 && (
        <p className="text-xs text-muted">{t.unavailable}: {down.map((s) => `${s.label} (${s.reason ?? s.state})`).join(", ")}</p>
      )}
      <p aria-live="polite" className="sr-only">{current ? `${current.label} selected` : ""}</p>
    </>
  );
}
