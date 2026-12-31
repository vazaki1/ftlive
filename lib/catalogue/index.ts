import { guard } from "../embed";
import { slugify } from "../slug";
import type { Channel, Fixture, League, Team } from "../types";
import { channels as demoChannels, leagues as demoLeagues, mockFixtures } from "./mock";
import { hasReal, realFixtures, realLeagues } from "./real";

const leagues = hasReal ? realLeagues : demoLeagues;
const channels = hasReal ? [] : demoChannels;

/** The only place the app gets data from. Swap the mock for a real source here. */
const load = async (): Promise<Fixture[]> =>
  (hasReal ? realFixtures() : mockFixtures())
    .map((f) => ({ ...f, sources: f.sources.map((s) => guard(s, f.league.rightsConfirmed)) }))
    .sort((a, b) => a.kickoff - b.kickoff);

const loadChannels = async (): Promise<Channel[]> =>
  channels.map((c) => ({ ...c, sources: c.sources.map((s) => guard(s, c.rightsConfirmed)) }));

export const catalogue = {
  all: load,
  leagues: async (): Promise<League[]> => leagues,
  channels: loadChannels,
  channel: async (id: string) => (await loadChannels()).find((c) => c.id === id) ?? null,
  bySlug: async (slug: string) => (await load()).find((f) => f.slug === slug) ?? null,
  teams: async (): Promise<Team[]> => {
    const seen = new Map<string, Team>();
    for (const f of await load()) for (const team of [f.home, f.away]) seen.set(slugify(team.name), team);
    return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
  },
};
