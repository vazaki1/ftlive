import Link from "next/link";
import { Cards } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";

export default async function NotFound() {
  const live = (await catalogue.all()).filter((f) => f.status === "live").slice(0, 4);
  return (
    <>
      <div className="py-8 text-center">
        <h1 className="text-2xl font-black">Page not found</h1>
        <Link href="/search" className="mt-2 inline-flex min-h-[44px] items-center underline">Search for a team or match</Link>
      </div>
      {live.length > 0 && <><h2 className="mb-3 text-lg font-bold">Live now</h2><Cards items={live} /></>}
    </>
  );
}
