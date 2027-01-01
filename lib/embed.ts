import hosts from "./hosts.json";
import type { Source } from "./types";

export const TEST_STREAM = "/test-hls/";

/** Suffix match, so www. and regional nodes both pass. */
const allows = (list: string[], host: string) =>
  list.some((d) => host === d || host.endsWith("." + d));

/** Playable only if it is the built-in test stream, or https on an approved host. */
export function guard(source: Source, _rightsConfirmed: boolean): Source {
  const url = source.url;
  if (source.state !== "up") return { ...source, url: null };
  if (url?.startsWith(TEST_STREAM)) return source;
  let ok = false;
  try {
    const u = new URL(url ?? "");
    const allowed: string[] = source.kind === "hls" ? hosts.hls : hosts.embed;
    ok = u.protocol === "https:" && allows(allowed, u.hostname);
  } catch {
    ok = false;
  }
  return ok ? source : { ...source, state: "down", url: null, reason: "Host not approved" };
}
