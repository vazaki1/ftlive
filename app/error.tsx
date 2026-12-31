"use client";
import { t } from "@/lib/strings";
export default function ErrorState({ reset }: { reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-black">Something went wrong</h1>
      <button type="button" onClick={reset} className="mt-4 min-h-[44px] rounded-lg bg-accent px-5 font-bold text-black">{t.retry}</button>
    </div>
  );
}
