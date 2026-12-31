import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { slugify } from "@/lib/slug";
import { t } from "@/lib/strings";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await catalogue.teams()).find((team) => slugify(team.name) === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const team = await find((await params).slug);
  return team ? { title: team.name, alternates: { canonical: `/team/${slugify(team.name)}` } } : {};
}

export default async function TeamPage({ params }: Props) {
  const team = await find((await params).slug);
  if (!team) notFound();
  const items = (await catalogue.all()).filter((f) => f.home.name === team.name || f.away.name === team.name);
  return (
    <>
      <h1 className="text-2xl font-black">{team.name}</h1>
      <Section title={t.live} items={items.filter((f) => f.status === "live")} empty="Not playing right now." />
      <Section title="Fixtures" items={items.filter((f) => f.status === "scheduled")} empty={t.noFixtures} />
      <Section title={t.results} items={items.filter((f) => f.status === "finished" || f.status === "abandoned").reverse()} empty="No results yet." />
    </>
  );
}
