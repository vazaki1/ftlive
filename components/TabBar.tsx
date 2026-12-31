"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/strings";

const tabs = [
  { href: "/", label: t.tabs.live, match: /^\/($|watch)/, icon: "M12 9a3 3 0 100 6 3 3 0 000-6zM6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4" },
  { href: "/schedule", label: t.tabs.schedule, match: /^\/schedule/, icon: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" },
  { href: "/leagues", label: t.tabs.leagues, match: /^\/(league|team)/, icon: "M8 4h8v5a4 4 0 01-8 0zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8" },
  { href: "/tv", label: t.tabs.tv, match: /^\/tv/, icon: "M4 7h16v12H4zM9 3l3 4 3-4" },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-3xl">
        {tabs.map((tab) => {
          const active = tab.match.test(path);
          return (
            <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined}
              className={`flex h-16 flex-1 flex-col items-center justify-center text-xs font-semibold ${active ? "text-accent" : "text-muted"}`}>
              <svg aria-hidden viewBox="0 0 24 24" className="mb-1 h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={tab.icon} /></svg>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
