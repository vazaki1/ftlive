import { TEST_STREAM } from "../embed";
import { day } from "../format";
import type { Fixture, FixtureStatus, League, Source, Team } from "../types";

// SAMPLE DATA. Replace these with real leagues, teams and fixtures.
export const leagues: League[] = [
  { id: "shack", name: "Shack League", area: "Kampala", rightsConfirmed: false },
  { id: "lakeside", name: "Lakeside Sunday League", area: "Entebbe", rightsConfirmed: false },
  { id: "hills", name: "Seven Hills Cup", area: "Kampala", rightsConfirmed: false },
];

const team = (name: string, shortName: string): Team => ({ name, shortName });
const src = (n: number, state: Source["state"] = "up", reason?: string): Source => ({
  id: `s${n}`, label: `Stream ${n}`, quality: n === 1 ? "hd" : "sd", state, reason,
  embed: state === "up" ? `${TEST_STREAM}?n=${n}` : null,
});

type Row = [string, number, Team, Team, string, number, FixtureStatus, Source[], [number, number]?];

const rows: Row[] = [
  ["1", 0, team("Kisenyi Stars", "KIS"), team("Katwe United", "KAT"), "Community Ground", -50, "live", [src(1), src(2), src(3, "down", "Camera offline")], [1, 0]],
  ["2", 0, team("Bwaise Rangers", "BWA"), team("Kamwokya FC", "KAM"), "Northside Pitch", -30, "live", [src(1), src(2, "idle", "Not started")], [0, 0]],
  ["3", 1, team("Kitoro Sailors", "KTR"), team("Abaita Boys", "ABA"), "Lakeside Field", -65, "live", [src(1)], [2, 2]],
  ["4", 2, team("Mengo Hill", "MEN"), team("Namirembe XI", "NAM"), "Valley Ground", -15, "live", [], [0, 1]],
  ["5", 0, team("Makindye Lions", "MAK"), team("Nsambya City", "NSA"), "Community Ground", 90, "scheduled", []],
  ["6", 1, team("Nkumba Eagles", "NKU"), team("Kajjansi FC", "KAJ"), "Lakeside Field", 180, "scheduled", []],
  ["7", 2, team("Rubaga Royals", "RUB"), team("Old Kampala", "OLD"), "Valley Ground", 240, "scheduled", []],
  ["8", 0, team("Katwe United", "KAT"), team("Bwaise Rangers", "BWA"), "Northside Pitch", -1500, "finished", [], [1, 3]],
  ["9", 1, team("Abaita Boys", "ABA"), team("Nkumba Eagles", "NKU"), "Lakeside Field", -1600, "finished", [], [0, 0]],
  ["10", 2, team("Namirembe XI", "NAM"), team("Rubaga Royals", "RUB"), "Valley Ground", -200, "abandoned", []],
];

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function mockFixtures(): Fixture[] {
  // Times are relative to now (rounded to 15 minutes) so the demo is never empty.
  const base = Math.floor(Date.now() / 900_000) * 900;
  const today = day(base);
  return rows.map(([id, l, home, away, venue, mins, status, sources, score]) => ({
    id, home, away, venue, status, sources, score,
    league: leagues[l]!,
    kickoff: base + mins * 60,
    // Date-free in the demo so links keep working past midnight.
    slug: `${slugify(home.name)}-vs-${slugify(away.name)}`,
  }));
}
