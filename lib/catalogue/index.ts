import { guard } from "../embed";
import type { Fixture, League } from "../types";
import { leagues, mockFixtures } from "./mock";

/** The only place the app gets data from. Swap the mock for a real source here. */
const load = async (): Promise<Fixture[]> =>
  mockFixtures()
    .map((f) => ({ ...f, sources: f.sources.map((s) => guard(s, f.league)) }))
    .sort((a, b) => a.kickoff - b.kickoff);

export const catalogue = {
  all: load,
  leagues: async (): Promise<League[]> => leagues,
  bySlug: async (slug: string) => (await load()).find((f) => f.slug === slug) ?? null,
};
