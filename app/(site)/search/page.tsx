import type { Metadata } from "next";
import Link from "next/link";
import { Hopper } from "@/components/Hopper";
import { HopperPicks } from "@/components/HopperPicks";
import { getTrips } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { ListingPage } from "@/components/site/ListingPage";

export const metadata: Metadata = { title: "Search trips", robots: { index: false } };

export default async function Search({ searchParams }: PageProps<"/search">) {
  const raw = (await searchParams).q;
  const q = (typeof raw === "string" ? raw : "").trim().slice(0, 60);
  const trips = q ? await getTrips({ q }) : await getTrips();
  const { guide } = await getSettings();
  return (
    <ListingPage title={q ? `Trips for “${q}”` : "All trips"} trips={trips}
      crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]}
      empty={<>
        {guide && <Hopper mood="lost" />}
        <p className="headline mt-4 break-words text-2xl">No trips match “{q}” yet.</p>
        <p className="mt-2 text-muted">{guide && "Hopper looked everywhere. "}Check the spelling, or pick one of these.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/upcoming-trips" className="press rounded-full bg-ink px-6 py-3 font-extrabold text-white">See upcoming trips</Link>
          <Link href="/international-trips" className="press rounded-full border border-line bg-white px-6 py-3 font-extrabold">Trips abroad</Link>
        </div>
        <HopperPicks />
      </>} />
  );
}
