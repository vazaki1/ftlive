import { AdSlot, LeagueNav, Section } from "@/components/ui";
import { catalogue } from "@/lib/catalogue";
import { clock, day } from "@/lib/format";
import { t } from "@/lib/strings";

export const revalidate = 30;

export default async function Home() {
  const [all, leagues] = await Promise.all([catalogue.all(), catalogue.leagues()]);
  const now = Math.floor(Date.now() / 1000);
  return (
    <>
      <h1 className="sr-only">{t.tagline}</h1>
      <LeagueNav leagues={leagues} />
      <Section title={t.live} items={all.filter((f) => f.status === "live")} empty={t.noLive} />
      <AdSlot />
      <Section title={t.upcoming} items={all.filter((f) => f.status === "scheduled" && day(f.kickoff) === day(now))} />
      <Section title={t.results} items={all.filter((f) => f.status === "finished" || f.status === "abandoned").reverse()} />
      <p className="mt-4 text-xs text-muted">{t.updated} {clock(now)}</p>
    </>
  );
}
