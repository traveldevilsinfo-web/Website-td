import { ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { CITIES, FARE_DAYS, fareKey, FLIGHTS, freshFare, googleFlights } from "@/lib/flights";
import { dateShort } from "@/lib/format";
import { istToday } from "@/lib/ops-rules";
import { getFares } from "@/lib/settings";
import { EmptyState, PageHeader, Section, btnLink, input } from "@/components/admin/ui";
import { SaveForm } from "@/components/admin/SaveForm";
import { flightDates, saveFares } from "./actions";

export default async function FlightsPage() {
  await requireUser();
  const [dates, fares] = await Promise.all([flightDates(), getFares()]);
  const today = istToday();
  return (
    <>
      <PageHeader title="Flight prices" description={`Shown on the group trips abroad. Check them once a week: a price over ${FARE_DAYS} days old hides itself, and the Google Flights button stays.`} />
      {!dates.length && <EmptyState text="No upcoming group departures abroad." />}
      {!!dates.length && (
        <SaveForm action={saveFares} submitLabel="Save prices">
          {Object.entries(FLIGHTS).map(([slug, f]) => {
            const rows = dates.filter((d) => d.slug === slug);
            return rows.length > 0 && (
              <Section key={slug} title={rows[0].title} description={`Tap Check, pick the cheapest flight that lands in ${f.into.name} ${f.land} on the first day, then type the full price (there and back, 1 adult).`}>
                {rows.map((r) => (
                  <fieldset key={r.start} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                    <legend className="mb-3 text-sm font-bold text-gray-900">{dateShort(r.start)} to {dateShort(r.end)}</legend>
                    <div className="grid gap-4 sm:grid-cols-3">
                      {CITIES.map((c) => {
                        const key = fareKey(slug, r.start, c.code), fare = fares[key];
                        return (
                          <div key={key}>
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <label htmlFor={key} className="text-[13px] font-semibold text-gray-700">{c.name}, ₹</label>
                              <a href={googleFlights(c.code, f.into.code, f.home.code, r.start, r.end)} target="_blank" rel="noopener noreferrer" className={btnLink}>
                                Check<span className="sr-only"> {c.name}, {dateShort(r.start)}, on Google Flights</span> <ExternalLink aria-hidden className="size-3" />
                              </a>
                            </div>
                            <input id={key} name={key} type="number" inputMode="numeric" min={3000} max={300000} defaultValue={fare?.price} placeholder="No price" className={input} />
                            <p className={`mt-1.5 text-xs ${fare && !freshFare(fare, today) ? "font-semibold text-red-600" : "text-gray-500"}`}>
                              {!fare ? "Only the button shows" : `Checked ${dateShort(fare.on)}${freshFare(fare, today) ? "" : ": too old, hidden"}`}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm font-medium">
                      <input type="checkbox" name={`same|${slug}|${r.start}`} className="size-4 accent-brand" /> I checked these today and they are still right
                    </label>
                  </fieldset>
                ))}
              </Section>
            );
          })}
        </SaveForm>
      )}
    </>
  );
}
