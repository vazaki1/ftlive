"use client";
import { useEffect, useRef, useState } from "react";
import type Hls from "hls.js";

export interface Level { index: number; label: string }
const SAVER = "ftlive-saver";

/**
 * Plays an HLS stream. Uses hls.js where possible (gives a quality menu), otherwise the
 * browser's own HLS support. Calls onFail when the stream is dead or stuck.
 */
export function useVideo(url: string | null, attempt: number, onFail: () => void) {
  const video = useRef<HTMLVideoElement>(null);
  const hls = useRef<Hls | null>(null);
  const fail = useRef(onFail);
  fail.current = onFail;
  const [levels, setLevels] = useState<Level[]>([]);
  const [level, setLevel] = useState(-1);
  const [saver, setSaver] = useState(false);
  const saverRef = useRef(false);

  useEffect(() => {
    try { saverRef.current = localStorage.getItem(SAVER) === "1"; setSaver(saverRef.current); } catch {}
  }, []);

  // Data saver holds the player at the smallest picture.
  const applySaver = (h: Hls) => {
    if (!h.levels.length) return;
    let lowest = 0;
    h.levels.forEach((l, i) => { if (l.bitrate < h.levels[lowest]!.bitrate) lowest = i; });
    h.autoLevelCapping = saverRef.current ? lowest : -1;
    if (saverRef.current) { h.currentLevel = lowest; setLevel(lowest); } else { h.currentLevel = -1; setLevel(-1); }
  };

  useEffect(() => {
    const el = video.current;
    if (!el || !url) return;
    let stopped = false, failed = false, retried = false, stuck = 0, last = 0;
    setLevels([]); setLevel(-1);
    const give = () => { if (!failed && !stopped) { failed = true; fail.current(); } };

    // Stuck for 15 seconds while meant to be playing counts as dropped.
    const watch = setInterval(() => {
      stuck = !el.paused && !el.ended && el.currentTime === last && navigator.onLine ? stuck + 1 : 0;
      last = el.currentTime;
      if (stuck >= 15) give();
    }, 1000);

    void import("hls.js").then(({ default: HlsJs }) => {
      if (stopped) return;
      if (!HlsJs.isSupported()) {
        if (!el.canPlayType("application/vnd.apple.mpegurl")) return give();
        el.addEventListener("error", give);
        el.src = url;
        return;
      }
      const h = new HlsJs({ capLevelToPlayerSize: true });
      hls.current = h;
      h.on(HlsJs.Events.MANIFEST_PARSED, () => {
        setLevels(h.levels.map((l, index) => ({ index, label: `${l.height}p` })).reverse());
        if (saverRef.current) applySaver(h);
        void el.play().catch(() => {});
      });
      h.on(HlsJs.Events.ERROR, (_, data) => {
        if (!data.fatal) return;
        if (data.type === HlsJs.ErrorTypes.MEDIA_ERROR && !retried) { retried = true; h.recoverMediaError(); return; }
        give();
      });
      h.loadSource(url);
      h.attachMedia(el);
    }).catch(give);

    return () => {
      stopped = true;
      clearInterval(watch);
      el.removeEventListener("error", give);
      hls.current?.destroy();
      hls.current = null;
      el.removeAttribute("src");
      el.load();
    };
  }, [url, attempt]);

  return {
    video, levels, level, saver,
    chooseLevel: (i: number) => { if (hls.current) { hls.current.autoLevelCapping = -1; hls.current.currentLevel = i; setLevel(i); } },
    toggleSaver: () => {
      saverRef.current = !saverRef.current;
      setSaver(saverRef.current);
      try { localStorage.setItem(SAVER, saverRef.current ? "1" : "0"); } catch {}
      if (hls.current) applySaver(hls.current);
    },
  };
}
