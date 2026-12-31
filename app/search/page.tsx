import type { Metadata } from "next";
import { Search, type Entry } from "@/components/Search";
import { catalogue } from "@/lib/catalogue";
import { day } from "@/lib/format";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Search", alternates: { canonical: "/search" } };

export default async function SearchPage() {
  const [all, leagues, teams] = await Promise.all([catalogue.all(), catalogue.leagues(), catalogue.teams()]);
  const entries: Entry[] = [
    ...teams.map((x) => ({ href: `/team/${slugify(x.name)}`, title: x.name, note: "Team" })),
    ...leagues.map((l) => ({ href: `/league/${l.id}`, title: l.name, note: `League · ${l.sport}` })),
    ...all.map((f) => ({ href: `/watch/${f.slug}`, title: `${f.home.name} vs ${f.away.name}`, note: `${f.league.name} · ${day(f.kickoff)}` })),
  ];
  return (<><h1 className="mb-3 text-xl font-black">Search</h1><Search entries={entries} /></>);
}
