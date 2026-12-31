"use client";
import { useEffect } from "react";

const TV = /smart-?tv|tizen|web0s|webos|vidaa|hbbtv|netcast|viera|bravia|aft[a-z]|android ?tv|googletv/i;
type Dir = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";
const KEYS: Record<number, Dir> = { 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown" };

/** On TVs, the remote's arrows move between links and buttons. Other devices are left alone. */
export function TvRemote() {
  useEffect(() => {
    if (!TV.test(navigator.userAgent)) return;
    const onKey = (e: KeyboardEvent) => {
      const dir = KEYS[e.keyCode];
      if (!dir) return;
      // In big screen mode only the controls on top of the video can be chosen.
      const root: ParentNode = document.querySelector("[data-big='true']") ?? document;
      const items = Array.from(root.querySelectorAll<HTMLElement>("a[href], button, select, input, video")).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
      const now = document.activeElement as HTMLElement | null;
      let next: HTMLElement | undefined;
      if (!now || !items.includes(now)) next = items[0];
      else {
        const a = now.getBoundingClientRect();
        const vertical = dir === "ArrowUp" || dir === "ArrowDown";
        const sign = dir === "ArrowUp" || dir === "ArrowLeft" ? -1 : 1;
        let best = Infinity;
        for (const el of items) {
          if (el === now) continue;
          const b = el.getBoundingClientRect();
          const dx = b.left + b.width / 2 - (a.left + a.width / 2);
          const dy = b.top + b.height / 2 - (a.top + a.height / 2);
          const along = (vertical ? dy : dx) * sign;
          const across = Math.abs(vertical ? dx : dy);
          // Left and right stay on the same row.
          if (along <= 4 || (!vertical && across > a.height)) continue;
          if (along + across * 2 < best) { best = along + across * 2; next = el; }
        }
      }
      // With nothing further that way, let the page scroll.
      if (!next) return;
      e.preventDefault();
      next.focus();
      next.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
