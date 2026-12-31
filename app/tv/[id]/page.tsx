import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Player } from "@/components/Player";
import { AdSlot, Empty } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await catalogue.channel((await params).id);
  return c ? { title: c.name, alternates: { canonical: `/tv/${c.id}` } } : {};
}

export default async function ChannelPage({ params }: Props) {
  const c = await catalogue.channel((await params).id);
  if (!c) notFound();
  return (
    <>
      {c.sources.some((s) => s.state === "up") ? <Player key={c.id} sources={c.sources} title={c.name} /> : <Empty>{c.name} is off air.</Empty>}
      <h1 className="mt-4 text-2xl font-black">{c.name}</h1>
      <p className="text-muted">{c.about}</p>
      <AdSlot />
    </>
  );
}
