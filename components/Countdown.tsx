"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/strings";

export function Countdown({ kickoff }: { kickoff: number }) {
  const [left, setLeft] = useState<number | null>(null);
  const router = useRouter();
  useEffect(() => {
    let refreshed = 0;
    const tick = () => {
      const s = Math.max(0, kickoff - Math.floor(Date.now() / 1000));
      setLeft(s);
      // After kickoff, check once a minute for the stream.
      if (s === 0 && Date.now() - refreshed > 60_000) { refreshed = Date.now(); router.refresh(); }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [kickoff, router]);
  if (left === null) return null;
  if (left === 0) return <p className="text-2xl font-black text-accent">{t.startingSoon}</p>;
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(left / 3600);
  return (
    <p className="text-center">
      <span className="block text-sm text-muted">{t.startsIn}</span>
      <span className="text-4xl font-black tabular-nums text-accent">{h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${pad(h)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`}</span>
    </p>
  );
}
