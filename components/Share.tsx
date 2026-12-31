"use client";
import { useState } from "react";
import { t } from "@/lib/strings";

export function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 3000); }
    } catch {}
  };
  return <button type="button" onClick={share} className="min-h-[44px] rounded-lg border border-line px-4 text-sm font-semibold">{copied ? t.copied : t.share}</button>;
}
