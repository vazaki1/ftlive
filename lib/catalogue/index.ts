import { guard } from "../embed";
import { dateKey, now } from "../format";
import { apiOn } from "../mode";
import { slugify } from "../slug";
import type { Channel, Fixture, League, Team } from "../types";
import { apiDay, mainLeagues } from "./api";
import { channels as demoChannels, leagues as demoLeagues, mockFixtures } from "./mock";
import { hasReal, realFixtures, realLeagues } from "./real";

// Sample data is used only while there is no sports data key and data/live.json is empty.
const channels = hasReal ? [] : demoChannels;
const byTime = (a: Fixture, b: Fixture) => a.kickoff - b.kickoff;
const guarded = (list: Fixture[]) => list.map((f) => ({ ...f, sources: f.sources.map((s) => guard(s, f.league.rightsConfirmed)) }));

async function byDate(date: string): Promise<{ fixtures: Fixture[]; missing: string[] }> {
  const own = realFixtures().filter((f) => dateKey(f.kickoff) === date);
  if (apiOn()) {
    const api = await apiDay(date);
    return { fixtures: guarded([...own, ...api.fixtures]).sort(byTime), missing: api.missing };
  }
  const list = hasReal ? own : mockFixtures().filter((f) => dateKey(f.kickoff) === date);
  return { fixtures: guarded(list).sort(byTime), missing: [] };
}

const today = async () => (await byDate(dateKey(now()))).fixtures;

/** Today's matches, plus your own matches (or the samples) from other days. */
async function all(): Promise<Fixture[]> {
  if (!apiOn()) return guarded(hasReal ? realFixtures() : mockFixtures()).sort(byTime);
  const date = dateKey(now());
  return [...(await today()), ...guarded(realFixtures().filter((f) => dateKey(f.kickoff) !== date))].sort(byTime);
}

async function leagues(): Promise<League[]> {
  if (!apiOn()) return hasReal ? realLeagues : demoLeagues;
  const list = new Map<string, League>();
  for (const l of [...realLeagues, ...mainLeagues, ...(await today()).map((f) => f.league)]) if (!list.has(l.id)) list.set(l.id, l);
  return [...list.values()];
}

async function bySlug(slug: string): Promise<Fixture | null> {
  const found = (await all()).find((f) => f.slug === slug);
  if (found || !apiOn()) return found ?? null;
  const m = slug.match(/-(\d{4})(\d{2})(\d{2})$/);
  if (!m) return null;
  const date = `${m[1]}-${m[2]}-${m[3]}`;
  // Only days near today, so made-up links cannot use up the data allowance.
  if (Math.abs(Date.parse(`${date}T09:00:00Z`) / 1000 - now()) > 7 * 86400) return null;
  return (await byDate(date)).fixtures.find((f) => f.slug === slug) ?? null;
}

const loadChannels = async (): Promise<Channel[]> =>
  channels.map((c) => ({ ...c, sources: c.sources.map((s) => guard(s, c.rightsConfirmed)) }));

export const catalogue = {
  all, today, byDate, leagues, bySlug,
  channels: loadChannels,
  channel: async (id: string) => (await loadChannels()).find((c) => c.id === id) ?? null,
  teams: async (): Promise<Team[]> => {
    const seen = new Map<string, Team>();
    for (const f of await all()) for (const team of [f.home, f.away]) seen.set(slugify(team.name), team);
    return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
  },
};
