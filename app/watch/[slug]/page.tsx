import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Player } from "@/components/Player";
import { AdSlot } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { clock, day } from "@/lib/format";
import { SITE_URL, t } from "@/lib/strings";

export const revalidate = 20;
export const generateStaticParams = async () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await catalogue.bySlug((await params).slug);
  if (!f) return {};
  const title = `${f.home.name} vs ${f.away.name}`;
  return { title, alternates: { canonical: `/watch/${f.slug}` }, openGraph: { title, url: `/watch/${f.slug}` } };
}

export default async function Watch({ params }: Props) {
  const f = await catalogue.bySlug((await params).slug);
  if (!f) notFound();
  const title = `${f.home.name} vs ${f.away.name}`;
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Player sources={f.sources} title={title} />
      <h1 className="mt-4 text-2xl font-black">{title}</h1>
      {f.score && f.status !== "scheduled" && <p className="text-3xl font-black tabular-nums text-accent">{f.score[0]} – {f.score[1]}</p>}
      <p className="mt-1 text-muted">{f.league.name} · {f.venue}</p>
      <p className="text-muted">{t.status[f.status]} · {day(f.kickoff)}, {clock(f.kickoff)} EAT</p>
      <AdSlot />
    </>
  );
}
