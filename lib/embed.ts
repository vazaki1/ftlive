import type { League, Source } from "./types";

const ALLOWED = new Set(["www.youtube-nocookie.com", "www.youtube.com"]);
export const TEST_STREAM = "/test-stream.html";

/** A source is playable only if it is the built-in test card, or an approved host for a league with rights. */
export function guard(source: Source, league: League): Source {
  const url = source.embed;
  if (source.state !== "up") return { ...source, embed: null };
  if (url && (url === TEST_STREAM || url.startsWith(TEST_STREAM + "?"))) return source;
  let ok = false;
  try {
    const u = new URL(url ?? "");
    ok = league.rightsConfirmed && u.protocol === "https:" && ALLOWED.has(u.hostname) && u.pathname.startsWith("/embed/");
  } catch { ok = false; }
  return ok ? source : { ...source, state: "down", embed: null, reason: "Not approved" };
}
