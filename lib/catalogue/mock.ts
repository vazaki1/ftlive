import { TEST_STREAM } from "../embed";
import type { Channel, Fixture, FixtureStatus, League, Source, Team } from "../types";
import { dateKey } from "../format";
import { slugify } from "../slug";

// SAMPLE DATA ONLY. Real team names, but the fixtures and scores are made up and the
// video is a test pattern. No league here has streaming rights.
const league = (id: string, sport: League["sport"], name: string, area: string): League => ({ id, sport, name, area, rightsConfirmed: false });
export const leagues: League[] = [
  league("premier-league", "Football", "Premier League", "England"),
  league("la-liga", "Football", "La Liga", "Spain"),
  league("serie-a", "Football", "Serie A", "Italy"),
  league("champions-league", "Football", "Champions League", "Europe"),
  league("nba", "Basketball", "NBA", "USA"),
  league("six-nations", "Rugby", "Six Nations", "Europe"),
  league("nfl", "American football", "NFL", "USA"),
  league("volleyball-nations", "Volleyball", "Volleyball Nations League", "International"),
];

const team = (name: string, shortName: string): Team => ({ name, shortName });
const squads: Team[][] = [
  [team("Arsenal", "ARS"), team("Chelsea", "CHE"), team("Liverpool", "LIV"), team("Manchester City", "MCI"), team("Manchester United", "MUN"), team("Tottenham", "TOT")],
  [team("Real Madrid", "RMA"), team("Barcelona", "BAR"), team("Atletico Madrid", "ATM"), team("Sevilla", "SEV")],
  [team("Juventus", "JUV"), team("Inter Milan", "INT"), team("AC Milan", "MIL"), team("Napoli", "NAP")],
  [team("Bayern Munich", "BAY"), team("Paris Saint-Germain", "PSG"), team("Borussia Dortmund", "BVB"), team("Porto", "POR")],
  [team("Los Angeles Lakers", "LAL"), team("Boston Celtics", "BOS"), team("Golden State Warriors", "GSW"), team("Miami Heat", "MIA")],
  [team("England", "ENG"), team("France", "FRA"), team("Ireland", "IRL"), team("Wales", "WAL")],
  [team("Kansas City Chiefs", "KC"), team("Buffalo Bills", "BUF"), team("Dallas Cowboys", "DAL"), team("Philadelphia Eagles", "PHI")],
  [team("Brazil", "BRA"), team("Poland", "POL"), team("Japan", "JPN"), team("Italy", "ITA")],
];
const venues = Array<string>(leagues.length).fill("Sample venue");

const src = (n: number, state: Source["state"] = "up", reason?: string, file = "master.m3u8"): Source => ({
  id: `s${n}`, label: `Stream ${n}`, quality: n === 1 ? "hd" : "sd", kind: "hls", state, reason,
  url: state === "up" ? `${TEST_STREAM}${file}?n=${n}` : null,
});
const waiting = () => [src(1, "idle", "Not started")];

type Row = [league: number, home: number, away: number, minutes: number, status: FixtureStatus, sources: Source[], score?: [number, number]];

const today: Row[] = [
  [0, 0, 1, -50, "live", [src(1), src(2), src(3, "down", "Camera offline")], [1, 0]],
  // Stream 1 points at a missing file, to show automatic switching.
  [1, 0, 1, -30, "live", [src(1, "up", undefined, "missing.m3u8"), src(2)], [0, 0]],
  [2, 0, 1, -65, "live", [src(1)], [2, 2]],
  [3, 0, 1, -15, "live", [], [0, 1]],
  [4, 0, 1, -40, "live", [src(1)], [48, 44]],
  [7, 0, 1, -35, "live", [src(1)], [1, 1]],
  [0, 2, 3, 90, "scheduled", waiting()],
  [5, 0, 1, 180, "scheduled", waiting()],
  [6, 0, 1, 240, "scheduled", waiting()],
  [0, 4, 5, -1500, "finished", [], [1, 3]],
  [1, 2, 3, -1600, "finished", [], [0, 0]],
  [2, 2, 3, -200, "abandoned", []],
];

const make = (id: string, [l, h, a, mins, status, sources, score]: Row, base: number, slug?: string): Fixture => {
  const home = squads[l]![h]!, away = squads[l]![a]!, kickoff = base + mins * 60;
  return {
    id, home, away, status, sources, score, kickoff,
    league: leagues[l]!, venue: venues[l]!,
    slug: slug ?? `${slugify(home.name)}-vs-${slugify(away.name)}-${dateKey(kickoff).replace(/-/g, "")}`,
  };
};

export function mockFixtures(): Fixture[] {
  // Times are relative to now (rounded to 15 minutes) so the demo is never empty.
  const base = Math.floor(Date.now() / 900_000) * 900;
  // Today's demo links are date-free so they keep working past midnight.
  const list = today.map((r, i) => make(String(i + 1), r, base, `${slugify(squads[r[0]]![r[1]]!.name)}-vs-${slugify(squads[r[0]]![r[2]]!.name)}`));
  // Other days, for the schedule.
  for (const offset of [-1, 1, 2, 3, 5]) {
    const l = (offset + leagues.length) % leagues.length, past = offset < 0;
    list.push(make(`d${offset}`, [l, 3, 0, offset * 1440, past ? "finished" : "scheduled", past ? [] : waiting(), past ? [2, 1] : undefined], base));
  }
  return list;
}

export const channels: Channel[] = [
  { id: "ftlive-one", name: "FTLive One", about: "Demo channel", rightsConfirmed: false, sources: [src(1), src(2)] },
  { id: "community-sport", name: "Community Sport", about: "Demo channel", rightsConfirmed: false, sources: [src(1)] },
  { id: "replays", name: "Match Replays", about: "Coming soon", rightsConfirmed: false, sources: [] },
];
