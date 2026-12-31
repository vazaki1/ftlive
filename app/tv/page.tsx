import type { Metadata } from "next";
import Link from "next/link";
import { Empty, grid } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "TV channels", alternates: { canonical: "/tv" } };

export default async function Tv() {
  const channels = await catalogue.channels();
  return (
    <>
      <h1 className="mb-3 text-xl font-black">TV channels</h1>
      {!channels.length && <Empty>No channels yet.</Empty>}
      <div className={grid}>
        {channels.map((c) => (
          <Link key={c.id} href={`/tv/${c.id}`} className="block rounded-xl border border-line bg-card p-4">
            <span className="block font-bold">{c.name}</span>
            <span className="text-sm text-muted">{c.sources.some((s) => s.state === "up") ? c.about : "Off air"}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
