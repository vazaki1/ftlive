"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Empty } from "./ui";
import { t } from "@/lib/strings";

export interface Entry { href: string; title: string; note: string }

export function Search({ entries }: { entries: Entry[] }) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => { const timer = setTimeout(() => setQuery(text.trim().toLowerCase()), 200); return () => clearTimeout(timer); }, [text]);
  const found = query ? entries.filter((e) => `${e.title} ${e.note}`.toLowerCase().includes(query)).slice(0, 30) : [];
  return (
    <>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.search} aria-label={t.search}
        className="min-h-[48px] w-full rounded-xl border border-line bg-card px-4 text-base" />
      <p aria-live="polite" className="sr-only">{query ? `${found.length} results` : ""}</p>
      <ul className="mt-3">
        {found.map((e) => (
          <li key={e.href}>
            <Link href={e.href} className="block min-h-[44px] border-b border-line py-3">
              <span className="block font-semibold">{e.title}</span><span className="text-sm text-muted">{e.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      {query && !found.length && <Empty>{t.noResults}</Empty>}
    </>
  );
}
