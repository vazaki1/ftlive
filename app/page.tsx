import { Board } from "@/components/Board";
import { RecentlyWatched } from "@/components/Recent";
import { catalogue } from "@/lib/catalogue";
import { clock, now } from "@/lib/format";
import { t } from "@/lib/strings";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [all, leagues] = await Promise.all([catalogue.today(), catalogue.leagues()]);
  const time = now();
  return (
    <>
      <h1 className="sr-only">{t.tagline}</h1>
      <Board fixtures={all} leagues={leagues} today={all} />
      <RecentlyWatched />
      <p className="mt-4 text-xs text-muted">{t.updated} {clock(time)}</p>
    </>
  );
}
