export type FixtureStatus = "scheduled" | "live" | "finished" | "abandoned";

export interface League {
  id: string;
  name: string;
  area: string;
  /** Set to true only once you hold written permission to stream this league. */
  rightsConfirmed: boolean;
}

export interface Team { name: string; shortName: string }

export interface Source {
  id: string;
  label: string;
  quality: "sd" | "hd";
  state: "up" | "idle" | "down";
  reason?: string;
  embed: string | null;
}

export interface Fixture {
  id: string;
  slug: string;
  home: Team;
  away: Team;
  league: League;
  venue: string;
  kickoff: number; // unix seconds, UTC
  status: FixtureStatus;
  score?: [number, number];
  sources: Source[];
}
