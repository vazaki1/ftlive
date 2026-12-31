import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { t } from "@/lib/strings";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
const find = async (id: string) => (await catalogue.leagues()).find((l) => l.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await find((await params).id);
  return l ? { title: l.name, alternates: { canonical: `/league/${l.id}` } } : {};
}

export default async function LeaguePage({ params }: Props) {
  const league = await find((await params).id);
  if (!league) notFound();
  const items = (await catalogue.all()).filter((f) => f.league.id === league.id);
  return (
    <>
      <h1 className="text-2xl font-black">{league.name}</h1>
      <p className="text-muted">{league.sport} · {league.area}</p>
      <Section title={t.live} items={items.filter((f) => f.status === "live")} empty={t.noLive} />
      <Section title="Fixtures" items={items.filter((f) => f.status === "scheduled")} empty={t.noFixtures} />
      <Section title={t.results} items={items.filter((f) => f.status === "finished" || f.status === "abandoned").reverse()} empty="No results yet." />
    </>
  );
}
