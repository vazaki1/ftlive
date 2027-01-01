import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ui";
import { clock, day } from "@/lib/format";
import { scores } from "@/lib/scores";
import { SPORTS, type Game, type Sport } from "@/lib/scores/parse";
import { t } from "@/lib/strings";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ sport: string }> };
const isSport = (s: string): s is Sport => Object.hasOwn(SPORTS, s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sport } = await params;
  return isSport(sport) ? { title: `${SPORTS[sport].name} scores`, alternates: { canonical: `/scores/${sport}` } } : {};
}

function Row({ g }: { g: Game }) {
  const label = g.state === "live" ? g.note || t.live : g.state === "upcoming" ? clock(g.start) : g.state === "final" ? "Final" : g.note;
  return (
    <li className="rounded-xl border border-line bg-card p-3">
      <p className={`text-xs ${g.state === "live" ? "font-bold text-red-400" : "text-muted"}`}>{g.state === "live" && "● "}{label}</p>
      {([[g.home, g.homeScore], [g.away, g.awayScore]] as const).map(([team, score], i) => (
        <p key={i} className="mt-1 flex justify-between gap-3 font-semibold">
          <span className="truncate">{team}</span>
          <span className="tabular-nums">{g.state === "upcoming" ? "" : score}</span>
        </p>
      ))}
    </li>
  );
}

export default async function Scores({ params }: Props) {
  const { sport } = await params;
  if (!isSport(sport)) notFound();
  const { games, updated, problem } = await scores(sport);
  const groups = new Map<string, Game[]>();
  for (const g of games) groups.set(g.league, [...(groups.get(g.league) ?? []), g]);
  return (
    <>
      <nav aria-label="Sports" className="mb-4 flex gap-2">
        {(Object.keys(SPORTS) as Sport[]).map((s) => (
          <Link key={s} href={`/scores/${s}`} aria-current={s === sport ? "page" : undefined}
            className="flex min-h-[44px] items-center rounded-full border border-line px-4 text-sm font-semibold aria-[current=page]:bg-accent aria-[current=page]:text-black">
            {SPORTS[s].name}
          </Link>
        ))}
      </nav>
      <h1 className="text-xl font-black">{SPORTS[sport].name} today</h1>
      {updated && <p className="text-xs text-muted">{t.updated} {day(updated)}, {clock(updated)} EAT. This page updates by itself.</p>}
      {problem && <p role="status" className="mt-3 rounded-lg border border-amber-300/50 p-3 text-sm">{problem}</p>}
      {!problem && games.length === 0 && <p className="mt-3 rounded-lg border border-line p-4 text-muted">No games today.</p>}
      {[...groups].map(([league, list]) => (
        <section key={league} className="mt-5">
          <h2 className="mb-2 text-sm font-bold text-muted">{league}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{list.map((g) => <Row key={g.id} g={g} />)}</ul>
        </section>
      ))}
      <AdSlot />
    </>
  );
}
