import type { Metadata } from "next";
import Link from "next/link";
import { chip, Empty, grid } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leagues and teams", alternates: { canonical: "/leagues" } };

export default async function Leagues() {
  const [leagues, teams] = await Promise.all([catalogue.leagues(), catalogue.teams()]);
  return (
    <>
      <h1 className="mb-3 text-xl font-black">Leagues</h1>
      {!leagues.length && <Empty>No leagues yet.</Empty>}
      <div className={grid}>
        {leagues.map((l) => (
          <Link key={l.id} href={`/league/${l.id}`} className="block rounded-xl border border-line bg-card p-4">
            <span className="block font-bold">{l.name}</span><span className="text-sm text-muted">{l.sport} · {l.area}</span>
          </Link>
        ))}
      </div>
      <h2 className="mb-3 mt-6 text-lg font-bold">Teams</h2>
      {!teams.length && <Empty>No teams yet.</Empty>}
      <div className="flex flex-wrap gap-2">
        {teams.map((team) => <Link key={team.name} href={`/team/${slugify(team.name)}`} className={chip}>{team.name}</Link>)}
      </div>
    </>
  );
}
