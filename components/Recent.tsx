"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { chip } from "./ui";
import { t } from "@/lib/strings";

interface Item { href: string; title: string }
const KEY = "ftlive-recent";
const read = (): Item[] => {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? (v as Item[]) : []; }
  catch { return []; }
};

export function RememberWatched({ href, title }: Item) {
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([{ href, title }, ...read().filter((i) => i.href !== href)].slice(0, 6))); } catch {}
  }, [href, title]);
  return null;
}

export function RecentlyWatched() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => setItems(read()), []);
  if (!items.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-lg font-bold">{t.recent}</h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {items.map((i) => <Link key={i.href} href={i.href} className={chip}>{i.title}</Link>)}
      </div>
    </section>
  );
}
