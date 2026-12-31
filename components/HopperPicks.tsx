"use client";

import { useEffect, useState } from "react";
import type { GuideData } from "@/app/api/guide/route";
import { Row } from "./GuidePanel";

/** This Friday's trips for someone who hit a dead end. Read in the browser: the 404 page travels with every page, so it must stay light. Hidden when none leave. */
export function HopperPicks() {
  const [trips, setTrips] = useState<GuideData["friday"]>([]);
  useEffect(() => { fetch("/api/guide").then((r) => (r.ok ? r.json() : Promise.reject())).then((d: GuideData) => setTrips(d.friday), () => {}); }, []);
  if (!trips.length) return null;
  return (
    <section aria-label="Leaving this Friday" className="mx-auto mt-10 w-full max-w-md rounded-[1.75rem] border border-line bg-white px-5 pb-2 pt-5 text-left">
      <h2 className="text-xl font-extrabold">Leaving this Friday</h2>
      <p className="mb-1 text-sm font-semibold text-muted">Trips from Delhi NCR. Prices before 5% GST.</p>
      {trips.map((t) => <Row key={t.href} {...t} />)}
    </section>
  );
}
