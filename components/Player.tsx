"use client";
import { useEffect, useRef, useState } from "react";
import { useOnline } from "./Pwa";
import { useBigScreen, useWakeLock } from "./useBigScreen";
import { useVideo } from "./useVideo";
import { t } from "@/lib/strings";
import type { Source } from "@/lib/types";

type AirPlayVideo = HTMLVideoElement & { webkitShowPlaybackTargetPicker?: () => void };
const button = "min-h-[44px] shrink-0 rounded-lg border border-line px-4 text-sm font-semibold";

export function Player({ sources, title }: { sources: Source[]; title: string }) {
  const up = sources.filter((s) => s.state === "up" && s.url);
  const down = sources.filter((s) => s.state !== "up");
  const [id, setId] = useState(up[0]?.id);
  const [attempt, setAttempt] = useState(0);
  const [toast, setToast] = useState("");
  const [dead, setDead] = useState(false);
  const [can, setCan] = useState({ pip: false, cast: false });
  const failed = useRef(new Set<string>());
  const online = useOnline();
  const current = up.find((s) => s.id === id) ?? up[0];
  const hlsUrl = online && !dead && current?.kind === "hls" ? current.url : null;

  const show = (next: string) => {
    setId(next);
    setDead(false);
    setAttempt((n) => n + 1);
    const url = new URL(window.location.href);
    url.searchParams.set("source", next);
    window.history.replaceState(window.history.state, "", url);
  };
  const pick = (next: string) => { failed.current.clear(); setToast(""); show(next); };

  // Move to the next stream that has not failed. Stop when all have, so it never loops.
  const onFail = () => {
    if (!current) return;
    failed.current.add(current.id);
    const next = up.find((s) => !failed.current.has(s.id));
    if (!next) { setDead(true); setToast(""); return; }
    setToast(t.dropped(current.label, next.label));
    show(next.id);
  };
  const { video, levels, level, saver, chooseLevel, toggleSaver } = useVideo(hlsUrl, attempt, onFail);
  const { big, open, close, box, opener } = useBigScreen();
  const closer = useRef<HTMLButtonElement>(null);
  const playing = online && !dead && Boolean(current?.url);
  useWakeLock(playing);
  useEffect(() => { if (big) closer.current?.focus(); }, [big]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 6000); return () => clearTimeout(timer); }, [toast]);

  // ?source= picks a stream; anything unknown or unavailable falls back to the first working one.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("source");
    if (wanted && up.some((s) => s.id === wanted)) setId(wanted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const el = video.current as AirPlayVideo | null;
    setCan({ pip: Boolean(el && document.pictureInPictureEnabled), cast: Boolean(el && (el.webkitShowPlaybackTargetPicker || el.remote)) });
  }, [video, hlsUrl]);

  const pip = () => { void video.current?.requestPictureInPicture().catch(() => {}); };
  const cast = () => {
    const el = video.current as AirPlayVideo | null;
    if (el?.webkitShowPlaybackTargetPicker) el.webkitShowPlaybackTargetPicker();
    else void el?.remote?.prompt().catch(() => setToast("No screen found to cast to."));
  };
  const message = !online ? t.offline : dead ? t.allFailed : null;

  // The video keeps its place in the page when the size changes, so it does not restart.
  return (
    <>
      <div className={`-mx-4 bg-black portrait:sticky portrait:top-0 sm:mx-0 ${big ? "relative z-50 portrait:z-50" : "z-10"}`}>
        <div ref={box} data-big={big} className={big ? "fixed top-0 right-0 bottom-0 left-0 z-50 bg-black" : "relative w-full overflow-hidden pt-[56.25%] sm:rounded-xl"}>
          {message ? (
            <div className="absolute top-0 right-0 bottom-0 left-0 flex flex-col items-center justify-center p-4 text-center">
              <p>{message}</p>
              {dead && <button type="button" onClick={() => current && pick(current.id)} className={`${button} mt-3`}>{t.retry}</button>}
            </div>
          ) : current?.kind === "hls" ? (
            <video ref={video} title={title} controls autoPlay muted playsInline className="absolute top-0 left-0 h-full w-full bg-black" />
          ) : current?.url ? (
            // No sandbox attribute: video players need scripts and fullscreen. Hosts are limited by lib/hosts.json and the CSP.
            <iframe key={`${current.id}-${attempt}`} src={current.url} title={title} className="absolute top-0 left-0 h-full w-full border-0"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="origin" />
          ) : null}
          {toast && <p role="status" className="absolute left-3 right-3 top-16 rounded-lg bg-amber-300 p-2 text-center text-sm font-semibold text-black">{toast}</p>}
          {big && (
            <>
              <button ref={closer} type="button" onClick={close}
                className="absolute right-[calc(0.75rem+env(safe-area-inset-right))] top-[calc(0.75rem+env(safe-area-inset-top))] min-h-[44px] rounded-full border border-white bg-black px-4 font-bold text-white">
                ✕ {t.close}
              </button>
              <p className="pointer-events-none absolute bottom-[calc(4rem+env(safe-area-inset-bottom))] left-4 right-4 hidden text-center text-sm text-muted portrait:block">{t.rotate}</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto py-1">
        {playing && <button ref={opener} type="button" onClick={open} className="min-h-[44px] shrink-0 rounded-lg bg-accent px-4 font-bold text-black">⛶ {t.bigScreen}</button>}
        {up.length > 1 && up.map((s) => (
          <button key={s.id} type="button" aria-pressed={current?.id === s.id} onClick={() => pick(s.id)} className={`${button} aria-pressed:border-accent aria-pressed:text-accent`}>
            {s.label} · {s.quality.toUpperCase()}
          </button>
        ))}
      </div>
      {hlsUrl && (
        <div className="flex gap-2 overflow-x-auto py-1">
          {levels.length > 1 && (
            <label className={`${button} flex items-center`}>
              <span className="mr-2 text-muted">{t.quality}</span>
              <select value={level} onChange={(e) => chooseLevel(Number(e.target.value))} className="bg-transparent font-bold">
                <option value={-1} className="bg-card">{t.auto}</option>
                {levels.map((l) => <option key={l.index} value={l.index} className="bg-card">{l.label}</option>)}
              </select>
            </label>
          )}
          {levels.length > 1 && <button type="button" aria-pressed={saver} onClick={toggleSaver} className={`${button} aria-pressed:border-accent aria-pressed:text-accent`}>{t.saver}</button>}
          {can.pip && <button type="button" onClick={pip} className={button}>{t.pip}</button>}
          {can.cast && <button type="button" onClick={cast} className={button}>{t.cast}</button>}
        </div>
      )}
      {down.length > 0 && <p className="mt-1 text-xs text-muted">{t.unavailable}: {down.map((s) => `${s.label} (${s.reason ?? s.state})`).join(", ")}</p>}
    </>
  );
}
