import Link from "next/link";
import type { Faq } from "@/db/schema";
import { md } from "@/lib/markdown";
import { CtaBand, PageHero, type CardTrip } from "./ui";
import { byDuration, tripHref } from "@/lib/format";
import { breadcrumbs, itemList, jsonLdScript } from "@/lib/schema";
import { TripGrid } from "./TripGrid";
import { Faqs } from "./Faqs";

/** Shared layout for category / destination / month / collection pages. */
export function ListingPage({ title, intro, image, crumbs, trips: given, chips, content, faqs, empty, children }: {
  title: string; intro?: string | null; image?: string | null;
  crumbs: { label: string; href?: string }[];
  trips: CardTrip[];
  chips?: { label: string; href: string; active?: boolean }[];
  content?: string | null; faqs?: Faq[]; empty?: React.ReactNode; // a line, or everything to show when there are no trips
  children?: React.ReactNode; // extra section under the trips
}) {
  const trips = [...given].sort(byDuration); // every list runs shortest trip first (1N, 2N, 3N…)
  return (
    <>
      <script {...jsonLdScript([breadcrumbs(crumbs), ...(trips.length ? [itemList(title, trips.map((t) => ({ title: t.title, href: tripHref(t) })))] : [])])} />
      <PageHero title={title} intro={intro} image={image ?? trips.find((t) => t.coverImage)?.coverImage} crumbs={crumbs} />

      {chips && chips.length > 1 && (
        <nav aria-label="Filter" className="border-b border-line">
          <div className="rail mx-auto max-w-7xl gap-2 py-4 [grid-auto-columns:max-content]">
            {chips.map((c) => (
              <Link key={c.href} href={c.href} aria-current={c.active ? "page" : undefined}
                className={`press rounded-full px-5 py-2.5 text-sm font-extrabold ${c.active ? "bg-ink text-white" : "bg-surface hover:bg-line"}`}>
                {c.label}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <section className="mx-auto max-w-7xl px-4 py-12">
        {trips.length ? <TripGrid trips={trips} /> : (
          <div className="rounded-[2rem] bg-surface px-4 py-12 text-center sm:px-12">
            {empty && typeof empty !== "string" ? empty : <>
              <p className="headline text-2xl">{empty ?? "New departures are being planned."}</p>
              <p className="mt-2 text-muted">Tell us where you want to go and we&apos;ll put a trip together for you.</p>
            </>}
          </div>
        )}
      </section>

      {children}

      {content && (
        <section className="mx-auto max-w-3xl px-4 pb-8">
          <div className="prose-admin" dangerouslySetInnerHTML={{ __html: md(content) }} />
        </section>
      )}
      <Faqs items={faqs ?? []} />
      <CtaBand />
    </>
  );
}
