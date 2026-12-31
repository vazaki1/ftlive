import type { MetadataRoute } from "next";
import { slugify } from "@/lib/slug";
import { catalogue } from "@/lib/catalogue";
import { SITE_URL } from "@/lib/strings";
export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [all, leagues] = await Promise.all([catalogue.all(), catalogue.leagues()]);
  const teams = await catalogue.teams();
  return ["", "/leagues", "/tv", "/search", ...teams.map((x) => `/team/${slugify(x.name)}`), ...["football", "nba", "nfl"].map((s) => `/scores/${s}`), ...leagues.map((l) => `/league/${l.id}`), ...all.map((f) => `/watch/${f.slug}`)].map((p) => ({ url: SITE_URL + p }));
}
