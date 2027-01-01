import { getCloudflareContext } from "@opennextjs/cloudflare";
import { TIME_ZONE } from "../strings";
import { parse, SPORTS, type Game, type Sport } from "./parse";

// Today every 20 minutes (72 a day) and other days every 6 hours keeps within 100 a day.
// On a paid plan, set SCORES_REFRESH_SECONDS lower (60 is the minimum).
const DEFAULT_REFRESH = 1200;
const OTHER_DAY_REFRESH = 21600;

export interface Board { games: Game[]; updated: number | null; problem?: string }
interface Saved extends Board { date: string; next: number }
interface KV { get(key: string, type: "json"): Promise<unknown>; put(key: string, value: string, o?: { expirationTtl: number }): Promise<void> }

// Each sport has its own secret, so each can use its own key.
const KEYS: Record<Sport, string> = { football: "API_FOOTBALL_KEY", nba: "API_NBA_KEY", nfl: "API_NFL_KEY" };

const memory = new Map<string, Saved>();

async function kv(): Promise<KV | undefined> {
  try { return ((await getCloudflareContext({ async: true })).env as { SCORES_KV?: KV }).SCORES_KV; }
  catch { return undefined; }
}

// Visitors never see the provider's error text. It goes to the server log only.
const WAIT = "Scores are updating. Check back in a few minutes.";
const running = new Map<string, Promise<Board>>();

/** One load at a time per sport, so simultaneous visitors share a single request. */
export function scores(sport: Sport, date?: string): Promise<Board> {
  const id = `${sport}:${date ?? ""}`;
  let job = running.get(id);
  if (!job) {
    job = load(sport, date).finally(() => running.delete(id));
    running.set(id, job);
  }
  return job;
}

async function load(sport: Sport, wanted?: string): Promise<Board> {
  const key = process.env[KEYS[sport]];
  if (!key) return { games: [], updated: null, problem: `${SPORTS[sport].name} scores are coming soon.` };

  const now = Math.floor(Date.now() / 1000);
  const current = new Intl.DateTimeFormat("en-CA", { timeZone: sport === "nba" ? "UTC" : TIME_ZONE }).format(now * 1000);
  const date = wanted ?? current;
  const refresh = date === current ? Math.max(60, Number(process.env.SCORES_REFRESH_SECONDS) || DEFAULT_REFRESH) : OTHER_DAY_REFRESH;
  const store = await kv();
  const name = `scores:v3:${sport}:${date}`;
  const saved = ((await store?.get(name, "json").catch(() => null)) as Saved | null) ?? memory.get(name);
  const today = saved?.date === date ? saved : undefined;
  if (today && now < today.next) return today;

  let result: Saved;
  try {
    const res = await fetch(SPORTS[sport].url(date), { headers: { "x-apisports-key": key }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const body = (await res.json()) as { response?: unknown[]; errors?: unknown };
    // This API reports problems in "errors", often with status 200.
    const errors = body.errors && typeof body.errors === "object" ? Object.values(body.errors).join(" ") : "";
    if (!res.ok || errors || !Array.isArray(body.response)) throw new Error(errors || `HTTP ${res.status}`);
    result = { date, next: now + refresh, updated: now, games: parse(sport, body.response) };
  } catch (e) {
    const reason = e instanceof Error ? e.message : "unknown error";
    console.error(`scores ${sport}: ${reason}`);
    // A per-minute limit clears quickly. Other failures wait, to protect the daily allowance.
    const delay = /per minute/i.test(reason) ? 90 : refresh;
    // Keep showing the last good scores; only show a notice when there are none.
    result = { date, next: now + delay, updated: today?.updated ?? null, games: today?.games ?? [], problem: today?.updated ? undefined : WAIT };
  }
  memory.set(name, result);
  await store?.put(name, JSON.stringify(result), { expirationTtl: 172800 }).catch(() => {});
  return result;
}
