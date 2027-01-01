export type Sport = "football" | "nba" | "nfl";
export type State = "live" | "upcoming" | "final" | "off";

export interface Game {
  id: string;
  league: string;
  start: number; // unix seconds
  state: State;
  venue: string;
  note: string; // e.g. "63'", "Q2", "Postponed"
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
}

// API-Football league ids, in display order. Add an id to show another competition.
export const EUROPE = [2, 3, 848, 39, 140, 135, 78, 61, 45, 48, 143, 137, 81, 66, 88, 94, 144, 203, 179, 40, 1, 4, 5];

// The API's shape is checked field by field, so a surprise gives a missing value, not a crash.
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const num = (v: unknown) => (typeof v === "number" ? v : null);
const str = (v: unknown, or = "") => (typeof v === "string" ? v : or);

function football(rows: Json[]): Game[] {
  return rows
    .filter((r) => EUROPE.includes(r?.league?.id))
    .sort((a, b) => EUROPE.indexOf(a.league.id) - EUROPE.indexOf(b.league.id))
    .map((r) => {
      const code = str(r.fixture?.status?.short);
      const state: State = ["1H", "HT", "2H", "ET", "BT", "P", "LIVE", "INT"].includes(code) ? "live"
        : ["FT", "AET", "PEN"].includes(code) ? "final" : ["NS", "TBD"].includes(code) ? "upcoming" : "off";
      const minute = num(r.fixture?.status?.elapsed);
      return {
        id: String(r.fixture?.id), league: `${str(r.league?.name)} · ${str(r.league?.country)}`,
        start: num(r.fixture?.timestamp) ?? 0, state, venue: str(r.fixture?.venue?.name),
        note: state === "live" ? (code === "HT" ? "Half time" : minute !== null ? `${minute}'` : "") : state === "off" ? str(r.fixture?.status?.long) : "",
        home: str(r.teams?.home?.name, "TBC"), away: str(r.teams?.away?.name, "TBC"),
        homeScore: num(r.goals?.home), awayScore: num(r.goals?.away),
      };
    });
}

function nba(rows: Json[]): Game[] {
  return rows.map((r) => {
    const code = Number(r?.status?.short);
    const state: State = code === 2 ? "live" : code === 3 ? "final" : code === 1 ? "upcoming" : "off";
    const quarter = num(r?.periods?.current);
    return {
      id: String(r?.id), league: "NBA", start: Math.floor(Date.parse(str(r?.date?.start)) / 1000) || 0, state, venue: str(r?.arena?.name),
      note: state === "live" ? [quarter ? `Q${quarter}` : "", str(r?.status?.clock)].join(" ").trim() : state === "off" ? str(r?.status?.long) : "",
      home: str(r?.teams?.home?.name, "TBC"), away: str(r?.teams?.visitors?.name, "TBC"),
      homeScore: num(r?.scores?.home?.points), awayScore: num(r?.scores?.visitors?.points),
    };
  });
}

function nfl(rows: Json[]): Game[] {
  return rows.map((r) => {
    const code = str(r?.game?.status?.short);
    const state: State = ["Q1", "Q2", "Q3", "Q4", "OT", "HT"].includes(code) ? "live"
      : ["FT", "AOT"].includes(code) ? "final" : code === "NS" ? "upcoming" : "off";
    return {
      id: String(r?.game?.id), league: str(r?.league?.name, "NFL"), start: num(r?.game?.date?.timestamp) ?? 0, state, venue: str(r?.game?.venue?.name),
      note: state === "live" ? [code, str(r?.game?.status?.timer)].join(" ").trim() : state === "off" ? str(r?.game?.status?.long) : "",
      home: str(r?.teams?.home?.name, "TBC"), away: str(r?.teams?.away?.name, "TBC"),
      homeScore: num(r?.scores?.home?.total), awayScore: num(r?.scores?.away?.total),
    };
  });
}

const RANK: Record<State, number> = { live: 0, upcoming: 1, final: 2, off: 3 };

export const SPORTS: Record<Sport, { name: string; url: (date: string) => string; parse: (rows: Json[]) => Game[] }> = {
  football: { name: "Football", url: (d) => `https://v3.football.api-sports.io/fixtures?date=${d}&timezone=Africa/Kampala`, parse: football },
  // NBA dates are UTC, so early morning in Kampala shows the night's games.
  nba: { name: "NBA", url: (d) => `https://v2.nba.api-sports.io/games?date=${d}`, parse: nba },
  nfl: { name: "NFL", url: (d) => `https://v1.american-football.api-sports.io/games?date=${d}&timezone=Africa/Kampala`, parse: nfl },
};

/** Live first; the sort is stable, so competition order is kept inside each state. */
export const parse = (sport: Sport, rows: unknown[]) => SPORTS[sport].parse(rows).sort((a, b) => RANK[a.state] - RANK[b.state]);
