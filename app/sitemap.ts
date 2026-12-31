import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { SITE_URL } from "@/lib/strings";
export const revalidate = 300;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [all, leagues] = await Promise.all([catalogue.all(), catalogue.leagues()]);
  return ["", ...["football", "nba", "nfl"].map((s) => `/scores/${s}`), ...leagues.map((l) => `/league/${l.id}`), ...all.map((f) => `/watch/${f.slug}`)].map((p) => ({ url: SITE_URL + p }));
}
