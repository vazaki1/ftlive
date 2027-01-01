import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/Player";
import { PlayerState } from "@/components/PlayerState";
import { RememberWatched } from "@/components/Recent";
import { Share } from "@/components/Share";
import { AdSlot, Cards, Empty } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { hasReal } from "@/lib/catalogue/real";
import { apiOn } from "@/lib/mode";
import { clock, day } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { SITE_URL, t } from "@/lib/strings";
import type { Fixture } from "@/lib/types";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await catalogue.bySlug((await params).slug);
  if (!f) return {};
  const title = `${f.home.name} vs ${f.away.name}`;
  return { title, alternates: { canonical: `/watch/${f.slug}` }, openGraph: { title, url: `/watch/${f.slug}` } };
}

/** Four matches still to watch: same competition first, live before later. */
function nextUp(all: Fixture[], f: Fixture) {
  const rank = (x: Fixture) => (x.league.id === f.league.id ? 0 : 2) + (x.status === "live" ? 0 : 1);
  return all.filter((x) => x.id !== f.id && (x.status === "live" || x.status === "scheduled")).sort((a, b) => rank(a) - rank(b) || a.kickoff - b.kickoff).slice(0, 4);
}

export default async function Watch({ params }: Props) {
  const f = await catalogue.bySlug((await params).slug);
  if (!f) notFound();
  const title = `${f.home.name} vs ${f.away.name}`;
  const playable = f.status === "live" && f.sources.some((s) => s.state === "up");
  const next = nextUp(await catalogue.all(), f);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "SportsEvent", name: title, url: `${SITE_URL}/watch/${f.slug}`,
    startDate: new Date(f.kickoff * 1000).toISOString(),
    location: { "@type": "Place", name: f.venue, address: f.league.area },
    eventStatus: `https://schema.org/${f.status === "abandoned" ? "EventCancelled" : "EventScheduled"}`,
    homeTeam: { "@type": "SportsTeam", name: f.home.name },
    awayTeam: { "@type": "SportsTeam", name: f.away.name },
  };
  return (
    <>
      {(hasReal || apiOn()) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <RememberWatched href={`/watch/${f.slug}`} title={title} />
      {playable ? <Player key={f.id} sources={f.sources} title={title} /> : <PlayerState f={f} />}
      <h1 className="mt-4 text-2xl font-black">{title}</h1>
      {f.score && f.status !== "scheduled" && <p className="text-3xl font-black tabular-nums text-accent">{f.score[0]} – {f.score[1]}</p>}
      <p className="mt-1 text-muted"><Link href={`/league/${f.league.id}`} className="underline">{f.league.name}</Link> {f.venue && ` · ${f.venue}`}</p>
      <p className="text-muted">{t.status[f.status]} · {day(f.kickoff)}, {clock(f.kickoff)} EAT</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {[f.home, f.away].map((team) => <Link key={team.name} href={`/team/${slugify(team.name)}`} className="flex min-h-[44px] items-center rounded-lg border border-line px-4 text-sm font-semibold">{team.name}</Link>)}
        <Share title={title} />
      </div>
      <h2 className="mb-3 mt-6 text-lg font-bold">{t.nextUp}</h2>
      {next.length ? <Cards items={next} /> : <Empty>Nothing else coming up.</Empty>}
      <AdSlot />
    </>
  );
}
