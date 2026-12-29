import { Header } from "@/components/Header";
import { Footer, WhatsAppButton } from "@/components/Footer";
import { LeadDialog } from "@/components/LeadDialog";
import { CustomTripDialog } from "@/components/CustomTripDialog";
import { getDestinationsWithTrips, getPublishedPageSlugs } from "@/lib/queries";
import { inWindow, legalLinks } from "@/lib/site";
import { OfferPopup } from "@/components/OfferPopup";
import { MysteryPostcard } from "@/components/MysteryPostcard";
import { getNav } from "@/lib/nav";
import { getSettings } from "@/lib/settings";
import { Tracking } from "@/components/site/Tracking";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, nav, dests, published] = await Promise.all([getSettings(), getNav(), getDestinationsWithTrips(), getPublishedPageSlugs()]);
  return (
    <>
      <Header settings={settings} nav={nav} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} nav={nav} legal={legalLinks.filter((l) => published.has(l.href.slice(1)))} />
      <WhatsAppButton number={settings.whatsapp} />
      <Tracking />
      <LeadDialog />
      {settings.game.enabled && <MysteryPostcard top={Math.max(settings.game.r3, settings.game.r5, settings.game.r10)} />}
      {settings.popup.enabled && inWindow(settings.popup.startsAt, settings.popup.endsAt) && <OfferPopup {...settings.popup} />}
      <CustomTripDialog destinations={dests.map((d) => d.name)} whatsapp={settings.whatsapp} />
    </>
  );
}
