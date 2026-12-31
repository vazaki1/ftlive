import data from "../../data/live.json";
import { slugify } from "../slug";
import type { Fixture, FixtureStatus, League, Source } from "../types";

// Turns data/live.json into matches. See REAL-STREAMS.md for the format.
interface RawStream { url?: string; quality?: string }
interface RawMatch { league?: string; home?: string; away?: string; venue?: string; kickoff?: string; status?: string; score?: number[]; streams?: RawStream[] }
interface RawLeague { id?: string; name?: string; area?: string; sport?: string; rightsConfirmed?: boolean }
const raw = data as { leagues: RawLeague[]; matches: RawMatch[] };

/** Accepts a normal YouTube link or an .m3u8 address. */
export function toSource(s: RawStream, i: number, status: FixtureStatus): Source {
  const url = (s.url ?? "").trim();
  const video = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/)?.[1];
  const hls = !video && /\.m3u8($|\?)/.test(url);
  const state: Source["state"] = status !== "live" ? "idle" : video || hls ? "up" : "down";
  return {
    id: `s${i + 1}`, label: `Stream ${i + 1}`, quality: s.quality === "sd" ? "sd" : "hd",
    kind: hls ? "hls" : "embed", state,
    reason: state === "up" ? undefined : state === "idle" ? "Not started" : "Link not recognised",
    url: state !== "up" ? null : video ? `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&playsinline=1` : url,
  };
}

export const realLeagues: League[] = raw.leagues.flatMap((l) =>
  l.id && l.name ? [{ id: slugify(l.id), name: l.name, area: l.area ?? "", sport: l.sport === "Basketball" ? "Basketball" : "Football", rightsConfirmed: l.rightsConfirmed === true }] : [],
);

const STATUS: FixtureStatus[] = ["scheduled", "live", "finished", "abandoned"];
const team = (name: string) => ({ name, shortName: name.slice(0, 3).toUpperCase() });

/** A match with a missing name, unknown league or unreadable time is left out, and logged. */
export function realFixtures(): Fixture[] {
  return raw.matches.flatMap((m, i) => {
    const league = realLeagues.find((l) => l.id === slugify(m.league ?? ""));
    // Kickoff is Uganda time, written as "2027-01-02 16:00".
    const kickoff = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(m.kickoff ?? "") ? Date.parse(`${m.kickoff!.replace(" ", "T")}:00+03:00`) / 1000 : NaN;
    if (!league || !m.home || !m.away || Number.isNaN(kickoff)) {
      console.warn(`data/live.json: match ${i + 1} skipped. Check league, home, away and kickoff.`);
      return [];
    }
    const status = STATUS.find((s) => s === m.status) ?? "scheduled";
    const score = m.score?.length === 2 ? ([m.score[0]!, m.score[1]!] as [number, number]) : undefined;
    return [{
      id: `r${i}`, slug: `${slugify(m.home)}-vs-${slugify(m.away)}-${m.kickoff!.slice(0, 10).replace(/-/g, "")}`,
      home: team(m.home), away: team(m.away), league, venue: m.venue ?? "", kickoff, status, score,
      sources: (m.streams ?? []).map((s, n) => toSource(s, n, status)),
    }];
  });
}

/** Demo matches and channels disappear as soon as there is one real match. */
export const hasReal = raw.matches.length > 0;
