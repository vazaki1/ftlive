import { getCloudflareContext } from "@opennextjs/cloudflare";
import { TIME_ZONE } from "../strings";
import { parse, SPORTS, type Game, type Sport } from "./parse";

// 15 minutes = at most 96 requests a day per sport, inside the free plan's 100.
// On a paid plan, set SCORES_REFRESH_SECONDS lower (60 is the minimum).
const DEFAULT_REFRESH = 900;

export interface Board { games: Game[]; updated: number | null; problem?: string }
interface Saved extends Board { date: string; tried: number }
interface KV { get(key: string, type: "json"): Promise<unknown>; put(key: string, value: string, o?: { expirationTtl: number }): Promise<void> }

// Each sport has its own secret, so each can use its own key.
const KEYS: Record<Sport, string> = { football: "API_FOOTBALL_KEY", nba: "API_NBA_KEY", nfl: "API_NFL_KEY" };

const memory = new Map<string, Saved>();

async function kv(): Promise<KV | undefined> {
  try { return ((await getCloudflareContext({ async: true })).env as { SCORES_KV?: KV }).SCORES_KV; }
  catch { return undefined; }
}

export async function scores(sport: Sport): Promise<Board> {
  const key = process.env[KEYS[sport]];
  if (!key) return { games: [], updated: null, problem: `${SPORTS[sport].name} scores are not set up yet.` };

  const now = Math.floor(Date.now() / 1000);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: sport === "nba" ? "UTC" : TIME_ZONE }).format(now * 1000);
  const refresh = Math.max(60, Number(process.env.SCORES_REFRESH_SECONDS) || DEFAULT_REFRESH);
  const store = await kv();
  const name = `scores:${sport}`;
  const saved = ((await store?.get(name, "json").catch(() => null)) as Saved | null) ?? memory.get(name);
  const today = saved?.date === date ? saved : undefined;
  // Failures are remembered too, so an error cannot use up the daily allowance.
  if (today && now - today.tried < refresh) return today;

  let next: Saved;
  try {
    const res = await fetch(SPORTS[sport].url(date), { headers: { "x-apisports-key": key }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const body = (await res.json()) as { response?: unknown[]; errors?: unknown };
    // This API reports problems in "errors", often with status 200.
    const errors = body.errors && typeof body.errors === "object" ? Object.values(body.errors).join(" ") : "";
    if (!res.ok || errors || !Array.isArray(body.response)) throw new Error(errors || `HTTP ${res.status}`);
    next = { date, tried: now, updated: now, games: parse(sport, body.response) };
  } catch (e) {
    const reason = e instanceof Error ? e.message : "unknown error";
    console.error(`scores ${sport}: ${reason}`);
    next = { date, tried: now, updated: today?.updated ?? null, games: today?.games ?? [], problem: `Couldn't get new scores: ${reason.slice(0, 160)}` };
  }
  memory.set(name, next);
  await store?.put(name, JSON.stringify(next), { expirationTtl: 172800 }).catch(() => {});
  return next;
}
