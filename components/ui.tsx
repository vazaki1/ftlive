import Link from "next/link";
import { clock, day } from "@/lib/format";
import { t } from "@/lib/strings";
import type { Fixture, League } from "@/lib/types";

export function FixtureCard({ f }: { f: Fixture }) {
  const up = f.sources.filter((s) => s.state === "up").length;
  return (
    <Link href={`/watch/${f.slug}`} className="block rounded-xl border border-line bg-card p-3 hover:border-accent">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="truncate">{f.league.name}</span>
        {f.status === "live" ? (
          <span className="shrink-0 rounded-full bg-red-700 px-2 py-0.5 font-bold text-white">
            {t.status.live}{up > 0 && ` · ${up} stream${up > 1 ? "s" : ""}`}
          </span>
        ) : (
          <span className="shrink-0">{f.status === "scheduled" ? clock(f.kickoff) : `${t.status[f.status]} · ${day(f.kickoff)}`}</span>
        )}
      </div>
      {[f.home, f.away].map((team, i) => (
        <div key={team.name} className="mt-2 flex items-center gap-3">
          <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-line text-[10px] font-bold">{team.shortName}</span>
          <span className="flex-1 truncate font-semibold">{team.name}</span>
          {f.score && f.status !== "scheduled" && <span className="text-lg font-bold tabular-nums">{f.score[i]}</span>}
        </div>
      ))}
    </Link>
  );
}

export function Section({ title, items, empty }: { title: string; items: Fixture[]; empty?: string }) {
  if (!items.length && !empty) return null;
  return (
    <section className="mt-6 first:mt-0">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {items.length ? (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">{items.map((f) => <FixtureCard key={f.id} f={f} />)}</div>
      ) : (
        <p className="rounded-xl border border-line p-4 text-muted">{empty}</p>
      )}
    </section>
  );
}

export function LeagueNav({ leagues }: { leagues: League[] }) {
  return (
    <nav aria-label={t.leagues} className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 py-1">
      {leagues.map((l) => (
        <Link key={l.id} href={`/league/${l.id}`} className="flex min-h-[44px] shrink-0 items-center rounded-full border border-line px-4 text-sm hover:border-accent">
          {l.name}
        </Link>
      ))}
    </nav>
  );
}

/** Reserved ad space. Put your ad network's code here; the height is fixed so the page never jumps. */
export function AdSlot() {
  return (
    <aside aria-label={t.ad} className="my-6 grid h-[100px] place-items-center rounded-lg border border-dashed border-line text-xs text-muted">
      {t.ad}
    </aside>
  );
}
