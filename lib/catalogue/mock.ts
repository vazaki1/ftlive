import { TEST_STREAM } from "../embed";
import type { Channel, Fixture, FixtureStatus, League, Source, Team } from "../types";
import { dateKey } from "../format";
import { slugify } from "../slug";

// SAMPLE DATA. Replace these with real leagues, teams, fixtures and channels.
export const leagues: League[] = [
  { id: "shack", sport: "Football", name: "Shack League", area: "Kampala", rightsConfirmed: false },
  { id: "lakeside", sport: "Football", name: "Lakeside Sunday League", area: "Entebbe", rightsConfirmed: false },
  { id: "hills", sport: "Football", name: "Seven Hills Cup", area: "Kampala", rightsConfirmed: false },
  { id: "hoops", sport: "Basketball", name: "Kampala Street Hoops", area: "Kampala", rightsConfirmed: false },
];

const team = (name: string): Team => ({ name, shortName: name.slice(0, 3).toUpperCase() });
const squads: Team[][] = [
  ["Kisenyi Stars", "Katwe United", "Bwaise Rangers", "Kamwokya FC", "Makindye Lions", "Nsambya City"].map(team),
  ["Kitoro Sailors", "Abaita Boys", "Nkumba Eagles", "Kajjansi FC"].map(team),
  ["Mengo Hill", "Namirembe XI", "Rubaga Royals", "Old Kampala"].map(team),
  ["Wandegeya Ballers", "Ntinda Heat", "Kololo Kings", "Naguru Flyers"].map(team),
];
const venues = ["Community Ground", "Lakeside Field", "Valley Ground", "City Court"];

const src = (n: number, state: Source["state"] = "up", reason?: string, file = "master.m3u8"): Source => ({
  id: `s${n}`, label: `Stream ${n}`, quality: n === 1 ? "hd" : "sd", kind: "hls", state, reason,
  url: state === "up" ? `${TEST_STREAM}${file}?n=${n}` : null,
});
const waiting = () => [src(1, "idle", "Not started")];

type Row = [league: number, home: number, away: number, minutes: number, status: FixtureStatus, sources: Source[], score?: [number, number]];

const today: Row[] = [
  [0, 0, 1, -50, "live", [src(1), src(2), src(3, "down", "Camera offline")], [1, 0]],
  // Stream 1 points at a missing file, to show automatic switching.
  [0, 2, 3, -30, "live", [src(1, "up", undefined, "missing.m3u8"), src(2)], [0, 0]],
  [1, 0, 1, -65, "live", [src(1)], [2, 2]],
  [2, 0, 1, -15, "live", [], [0, 1]],
  [3, 0, 1, -40, "live", [src(1)], [48, 44]],
  [0, 4, 5, 90, "scheduled", waiting()],
  [1, 2, 3, 180, "scheduled", waiting()],
  [2, 2, 3, 240, "scheduled", waiting()],
  [0, 1, 2, -1500, "finished", [], [1, 3]],
  [1, 1, 2, -1600, "finished", [], [0, 0]],
  [2, 1, 2, -200, "abandoned", []],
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
    const l = (offset + 4) % 4, past = offset < 0;
    list.push(make(`d${offset}`, [l, 3, 0, offset * 1440, past ? "finished" : "scheduled", past ? [] : waiting(), past ? [2, 1] : undefined], base));
  }
  return list;
}

export const channels: Channel[] = [
  { id: "ftlive-one", name: "FTLive One", about: "Demo channel", rightsConfirmed: false, sources: [src(1), src(2)] },
  { id: "community-sport", name: "Community Sport", about: "Demo channel", rightsConfirmed: false, sources: [src(1)] },
  { id: "replays", name: "Match Replays", about: "Coming soon", rightsConfirmed: false, sources: [] },
];
