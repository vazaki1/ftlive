import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot, LeagueNav, Section } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { t } from "@/lib/strings";

export const revalidate = 60;
export const generateStaticParams = async () => (await catalogue.leagues()).map((l) => ({ id: l.id }));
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
      <LeagueNav leagues={await catalogue.leagues()} />
      <h1 className="text-2xl font-black">{league.name}</h1>
      <p className="mb-4 text-muted">{league.area}</p>
      <Section title={t.live} items={items.filter((f) => f.status === "live")} />
      <Section title="Fixtures" items={items.filter((f) => f.status === "scheduled")} empty={t.noFixtures} />
      <Section title={t.results} items={items.filter((f) => f.status === "finished" || f.status === "abandoned")} />
      <AdSlot />
    </>
  );
}
