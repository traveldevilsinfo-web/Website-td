import Link from "next/link";
import { Hopper } from "@/components/Hopper";
import { HopperPicks } from "@/components/HopperPicks";
import { getSettings } from "@/lib/settings";

export default async function NotFound() {
  const { guide } = await getSettings();
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      {guide ? <Hopper mood="lost" /> : <p className="text-7xl" aria-hidden>🧭</p>}
      <h1 className="display mt-6 text-4xl sm:text-5xl">This trail doesn&apos;t exist.</h1>
      <p className="mt-4 text-lg text-muted">{guide ? "Hopper looked everywhere. The page may have moved." : "The page may have moved."} Let&apos;s get you back on the road.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="press rounded-full bg-brand px-6 py-3 font-extrabold text-white">Go home</Link>
        <Link href="/upcoming-trips" className="press rounded-full border border-line px-6 py-3 font-extrabold">See upcoming trips</Link>
        <Link href="/international-trips" className="press rounded-full border border-line px-6 py-3 font-extrabold">Trips abroad</Link>
      </div>
      <HopperPicks />
    </section>
  );
}
