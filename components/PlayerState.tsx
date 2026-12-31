import Link from "next/link";
import { Countdown } from "./Countdown";
import { clock, day } from "@/lib/format";
import { t } from "@/lib/strings";
import type { Fixture } from "@/lib/types";

/** What fills the player box when there is nothing to play. */
export function PlayerState({ f }: { f: Fixture }) {
  return (
    <div className="-mx-4 flex min-h-[220px] flex-col items-center justify-center bg-black p-4 text-center sm:mx-0 sm:aspect-video sm:rounded-xl">
      {f.status === "scheduled" ? (
        <>
          <Countdown kickoff={f.kickoff} />
          <p className="mt-2 text-muted">{day(f.kickoff)}, {clock(f.kickoff)} EAT</p>
        </>
      ) : f.status === "live" ? (
        <p className="text-muted">{t.noStream}</p>
      ) : (
        <>
          <p className="text-xl font-black">{f.status === "finished" ? t.ended : t.status.abandoned}</p>
          {f.score && <p className="mt-1 text-4xl font-black tabular-nums text-accent">{f.score[0]} – {f.score[1]}</p>}
        </>
      )}
      <Link href="/schedule" className="mt-3 flex min-h-[44px] items-center text-sm underline">{t.fixtures}</Link>
    </div>
  );
}
