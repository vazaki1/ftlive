"use client";
import { useState } from "react";
import { chip, Section } from "./ui";
import { t } from "@/lib/strings";
import type { Fixture, League, Sport } from "@/lib/types";

/** Home list with sport and competition filters. The full list is in the first HTML. */
export function Board({ fixtures, leagues, today }: { fixtures: Fixture[]; leagues: League[]; today: Fixture[] }) {
  const [sport, setSport] = useState<Sport | "All">("All");
  const [league, setLeague] = useState("all");
  const sports = [...new Set(leagues.map((l) => l.sport))];
  const inSport = leagues.filter((l) => sport === "All" || l.sport === sport);
  const keep = (f: Fixture) => (sport === "All" || f.league.sport === sport) && (league === "all" || f.league.id === league);
  const on = "aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-black";

  return (
    <>
      <div role="group" aria-label="Sport" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {(["All", ...sports] as const).map((s) => (
          <button key={s} type="button" aria-pressed={sport === s} onClick={() => { setSport(s); setLeague("all"); }} className={`${chip} ${on}`}>
            {s === "All" ? "All sports" : s}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Competition" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {[{ id: "all", name: "All competitions" }, ...inSport].map((l) => (
          <button key={l.id} type="button" aria-pressed={league === l.id} onClick={() => setLeague(l.id)} className={`${chip} aria-pressed:border-accent aria-pressed:text-accent`}>
            {l.name}
          </button>
        ))}
      </div>
      <Section title={t.live} items={fixtures.filter((f) => f.status === "live" && keep(f))} empty={t.noLive} />
      <Section title={t.upcoming} items={today.filter((f) => f.status === "scheduled" && keep(f))} empty="Nothing else scheduled today." />
      <Section title={t.results} items={fixtures.filter((f) => (f.status === "finished" || f.status === "abandoned") && keep(f)).reverse().slice(0, 6)} empty="No results yet." />
    </>
  );
}
