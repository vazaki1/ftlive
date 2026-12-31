"use client";
import { useEffect, useState } from "react";
import { useOnline } from "./Pwa";
import { t } from "@/lib/strings";
import type { Source } from "@/lib/types";

export function Player({ sources, title }: { sources: Source[]; title: string }) {
  const up = sources.filter((s) => s.state === "up" && s.embed);
  const [id, setId] = useState(up[0]?.id);
  const [attempt, setAttempt] = useState(0);
  const online = useOnline();
  const current = up.find((s) => s.id === id) ?? up[0];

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

  return (
    <div>
      <div className="relative -mx-4 aspect-video bg-black sm:mx-0 sm:overflow-hidden sm:rounded-xl">
        {!online ? (
          <p className="absolute inset-0 grid place-items-center p-4 text-center">{t.offline}</p>
        ) : current?.embed ? (
          // No sandbox attribute: video players need scripts and fullscreen. Hosts are limited by lib/embed.ts and the CSP.
          <iframe key={`${current.id}-${attempt}`} src={current.embed} title={title} className="absolute inset-0 size-full border-0"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="origin" />
        ) : (
          <p className="absolute inset-0 grid place-items-center p-4 text-center text-muted">{t.noStream}</p>
        )}
      </div>

      {sources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {sources.map((s) => {
            const enabled = s.state === "up";
            return (
              <button key={s.id} type="button" aria-disabled={!enabled} aria-pressed={current?.id === s.id}
                aria-describedby={enabled ? undefined : `why-${s.id}`} onClick={() => enabled && pick(s.id)}
                className="min-h-11 rounded-lg border border-line px-4 text-sm font-semibold aria-disabled:cursor-not-allowed aria-disabled:text-muted aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-black">
                {s.label} · {s.quality.toUpperCase()}
                {!enabled && <span id={`why-${s.id}`} className="block text-xs font-normal">{s.reason}</span>}
              </button>
            );
          })}
        </div>
      )}
      {up.length > 0 && (
        <button type="button" onClick={tryAnother} className="mt-2 min-h-11 text-sm text-muted underline">{t.notPlaying}</button>
      )}
      <p aria-live="polite" className="sr-only">{current ? `${current.label} selected` : ""}</p>
    </div>
  );
}
