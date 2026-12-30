import Link from "next/link";
import { dateShort } from "@/lib/format";
import { BEST_TAG, COUPLE_TAG, FAMILY_TAG, isPrivate } from "@/lib/international";
import { CountryTile, plural } from "./Abroad";
import { ByWho } from "./PackageCards";
import { Rail } from "./Rail";
import { SectionHead, type CardTrip } from "./ui";

const HOME = "/international-trips";
type Dest = { slug: string; name: string; heroImage: string | null };

/** Home: every country with a published trip. The next group date first, then the countries with most private trips. */
export function CountriesAbroad({ trips, dests }: { trips: CardTrip[]; dests: Dest[] }) {
  const tiles = dests.flatMap((d) => {
    const here = trips.filter((t) => t.destinationSlug === d.slug), n = here.filter(isPrivate).length;
    const next = here.filter((t) => !isPrivate(t)).flatMap((t) => t.batches.filter((b) => b.status !== "sold_out").map((b) => b.start)).sort()[0];
    const line = [next && `Next group ${dateShort(next)}`, n > 0 && plural(n).replaceAll(" ", "\u00a0")].filter(Boolean).join(" · ") || "See the trip";
    return here.length ? [{ d, n, next: next ?? "9", line }] : [];
  }).sort((a, b) => a.next.localeCompare(b.next) || b.n - a.n);
  if (!tiles.length) return null;
  return (
    <section className="pt-16" aria-label="Countries we travel to">
      <SectionHead eyebrow="Beyond India" title="Where to next, abroad?" subtitle="Join a group on fixed dates, or go privately on your own." href={HOME} hrefLabel="All international trips" />
      <Rail label="Countries" size="mini">
        {tiles.map(({ d, line }) => <CountryTile key={d.slug} c={{ slug: d.slug, name: d.name, image: d.heroImage }} line={line} href={`${HOME}/international/${d.slug}`} big />)}
      </Rail>
    </section>
  );
}

/** Home: private trips by who is going, one per country so a tab isn't four Vietnams. */
export function PrivateAbroad({ trips }: { trips: CardTrip[] }) {
  const own = trips.filter(isPrivate);
  const tabs = [["Best sellers", BEST_TAG], ["For two", COUPLE_TAG], ["Family", FAMILY_TAG]].map(([label, tag]) => ({
    label, trips: own.filter((t) => t.tags.includes(tag)).filter((t, i, all) => all.findIndex((o) => o.destinationSlug === t.destinationSlug) === i).slice(0, 4),
  })).filter((x) => x.trips.length);
  if (!tabs.length) return null;
  return (
    <section className="mt-20 bg-surface py-16" aria-labelledby="private-title">
      <div className="mx-auto max-w-7xl px-4">
        <ByWho tabs={tabs} title="Private trips abroad" text="Pick a ready plan, choose your dates and change what you like. We send you a quote." />
        <div className="mt-9 flex flex-wrap gap-2.5">
          <Link href={`${HOME}#quote`} className="press inline-flex min-h-11 items-center rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white hover:bg-brand-dark">Get a quote</Link>
          <Link href={`${HOME}#private`} className="press inline-flex min-h-11 items-center rounded-full border border-line bg-white px-6 py-3 text-sm font-extrabold hover:border-ink">See all {own.length} private trips</Link>
        </div>
      </div>
    </section>
  );
}
