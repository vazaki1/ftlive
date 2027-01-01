import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cards, Empty } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { dateKey, day, now } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ date: string }> };
const noon = (date: string) => Date.parse(`${date}T09:00:00Z`) / 1000; // 12:00 in Kampala
const valid = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(noon(date)) && dateKey(noon(date)) === date;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  return valid(date) ? { title: `Matches on ${day(noon(date))}`, alternates: { canonical: `/schedule/${date}` } } : {};
}

export default async function Schedule({ params }: Props) {
  const { date } = await params;
  if (!valid(date)) notFound();
  const today = dateKey(now());
  // Yesterday, today and the five days after.
  const days = [-1, 0, 1, 2, 3, 4, 5].map((n) => dateKey(noon(today) + n * 86400));
  // Only the days offered above are loaded, to protect the data allowance.
  if (!days.includes(date)) notFound();
  const { fixtures: items, missing } = await catalogue.byDate(date);
  return (
    <>
      <nav aria-label="Choose a day" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
        {days.map((d) => (
          <Link key={d} href={`/schedule/${d}`} aria-current={d === date ? "date" : undefined}
            className="flex min-h-[52px] min-w-[64px] shrink-0 flex-col items-center justify-center rounded-xl border border-line px-2 text-xs aria-[current=date]:border-accent aria-[current=date]:bg-accent aria-[current=date]:text-black">
            <span>{d === today ? "Today" : day(noon(d)).split(" ")[0]}</span><span className="text-lg font-black">{Number(d.slice(8))}</span>
          </Link>
        ))}
      </nav>
      <h1 className="my-4 text-xl font-black">{day(noon(date))}</h1>
      {missing.length > 0 && <p role="status" className="mb-3 text-sm text-muted">Not available for this day right now: {missing.join(", ")}.</p>}
      {items.length ? <Cards items={items} /> : <Empty>No matches on this day.</Empty>}
    </>
  );
}
