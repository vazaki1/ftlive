export type FixtureStatus = "scheduled" | "live" | "finished" | "abandoned";

export type Sport = "Football" | "Basketball" | "Rugby" | "American football" | "Volleyball";

export interface League {
  id: string;
  sport: Sport;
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
  /** "hls" plays in our own player; "embed" is another service's player in a frame. */
  kind: "hls" | "embed";
  state: "up" | "idle" | "down";
  reason?: string;
  url: string | null;
}

export interface Fixture {
  id: string;
  slug: string;
  home: Team;
  away: Team;
  league: League;
  venue: string;
  /** Match minute or quarter, when the data gives it. */
  note?: string;
  kickoff: number; // unix seconds, UTC
  status: FixtureStatus;
  score?: [number, number];
  sources: Source[];
}

export interface Channel {
  id: string;
  name: string;
  about: string;
  /** Set to true only once you hold written permission to carry this channel. */
  rightsConfirmed: boolean;
  sources: Source[];
}
