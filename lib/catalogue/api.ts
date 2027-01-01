import { scores } from "../scores";
import type { Sport as Feed, State } from "../scores/parse";
import { slugify } from "../slug";
import type { Fixture, FixtureStatus, League, Sport } from "../types";

// Real fixtures and scores from API-Sports. They carry no video: streaming needs rights.
const SPORT: Record<Feed, Sport> = { football: "Football", nba: "Basketball", nfl: "American football" };
const STATUS: Record<State, FixtureStatus> = { live: "live", upcoming: "scheduled", final: "finished", off: "abandoned" };

const league = (label: string, sport: Sport): League => {
  const [name = label, country] = label.split(" · ");
  return { id: slugify(label), sport, name, area: !country ? "USA" : country === "World" ? "International" : country, rightsConfirmed: false };
};

/** Always listed, so their pages exist on days without matches. */
export const mainLeagues: League[] = [
  ...["Premier League · England", "La Liga · Spain", "Serie A · Italy", "Bundesliga · Germany", "Ligue 1 · France", "UEFA Champions League · World", "UEFA Europa League · World"].map((l) => league(l, "Football")),
  league("NBA", "Basketball"),
  league("NFL", "American football"),
];

const team = (name: string) => ({ name, shortName: name.slice(0, 3).toUpperCase() });

export async function apiDay(date: string): Promise<{ fixtures: Fixture[]; missing: string[] }> {
  const feeds = Object.keys(SPORT) as Feed[];
  const boards = await Promise.all(feeds.map((f) => scores(f, date)));
  const missing: string[] = [];
  const fixtures = boards.flatMap((board, i) => {
    const sport = SPORT[feeds[i]!];
    if (board.problem) missing.push(sport);
    return board.games.map((g): Fixture => ({
      id: `${feeds[i]}-${g.id}`,
      // The date in the link is the day the data was asked for, so the match can be found again.
      slug: `${slugify(g.home)}-vs-${slugify(g.away)}-${date.replace(/-/g, "")}`,
      home: team(g.home), away: team(g.away), league: league(g.league, sport), venue: g.venue, note: g.note,
      kickoff: g.start, status: STATUS[g.state],
      score: g.homeScore !== null && g.awayScore !== null ? [g.homeScore, g.awayScore] : undefined,
      sources: [],
    }));
  });
  return { fixtures, missing };
}
