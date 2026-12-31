export type NavLink = { label: string; href: string };

export const legalLinks: NavLink[] = [
  { label: "Terms & Conditions", href: "/terms-and-condition" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Payment Policy", href: "/payment-policy" },
  { label: "Cancellation Policy", href: "/cancellation-policy" },
  { label: "Refund Policy", href: "/refund-policy" },
];

// Lead form options (also the server-side allow-list).
export const tripCategories = [
  "Backpacking Trips",
  "Treks",
  "Biking Trips",
  "Weekend Getaways",
  "All Girls Trips",
  "Honeymoon",
  "Domestic Customized",
  "International",
  "Corporate",
] as const;

export const budgets = ["Under ₹15,000", "₹15,000 – ₹30,000", "₹30,000 – ₹60,000", "₹60,000+"] as const;

/** Policy grid (JW-style): time-window columns × rows like "Cancellation charge". Empty cells = not filled yet. */
export type PolicyTable = { columns: string[]; rows: { label: string; cells: string[] }[]; notes: string };
const windows = ["30+ days before", "29–21 days", "20–15 days", "14–0 days"];
const emptyRows = (labels: string[]) => labels.map((label) => ({ label, cells: windows.map(() => "") }));

/** Calls and WhatsApp about trips abroad go to the first number, the second is shown beside it; every other page uses the one in Admin → Settings. */
export const INTL_PHONE = "+91 97111 78209";
export const INTL_PHONE_2 = "+91 84483 33209";
export const INTL_WHATSAPP = INTL_PHONE.replace(/\D/g, "");
/** ponytail: checkout addresses don't say the region, so trips abroad are matched by slug. Name new ones "…-group-trip". */
export const isIntlPath = (path: string | null) => /^\/international-trips(\/|$)|^\/booking\/([a-z-]+-group-trip|thailand-full-moon)$/.test(path ?? "");

// Fallbacks until Admin → Settings is saved.
export const defaultSettings = {
  phone: "+91 90000 00000",
  whatsapp: "919000000000",
  email: "hello@traveldevils.in",
  address: "",
  /** Sale / announcement strip above the header (Admin → Settings → Top bar). Dates are optional ISO datetimes. */
  topBar: {
    enabled: false,
    messages: [] as { text: string; href: string }[],
    bg: "#dc061d",
    fg: "#ffffff",
    startsAt: "",
    endsAt: "",
  },
  /** Christmas & New Year look: header/footer lights, snow on the homepage hero, polaroid line (Admin → Settings → Festive theme). */
  festive: true,
  /** Mascot in the corner that opens the trip guide (Admin → Settings → Mascot guide). Off = WhatsApp button and gift box. */
  guide: true,
  /** Mystery Postcard game: gift box on every page (inside the guide while that is on), coupon after 3, 5 and 10 rounds (Admin → Settings → Mystery Postcard). */
  game: { enabled: true, r3: 100, r5: 200, r10: 400 },
  /** Offer pop-up shown once per visitor shortly after they arrive (Admin → Settings → Offer pop-up). */
  popup: {
    enabled: false,
    image: "", // sale banner, portrait or square works best
    title: "Plan your next trip",
    text: "",
    code: "", // optional coupon code shown as a chip
    startsAt: "",
    endsAt: "",
  },
  socials: {} as Partial<Record<"instagram" | "facebook" | "youtube" | "linkedin", string>>,
  defaultCancellationPolicy: "",
  hero: {
    eyebrow: "", // empty = the Google rating from the stats below
    title: "Group trips from Delhi, every Friday",
    subtitle: "Group trips, treks and backpacking across India and abroad. Real captains, small groups, zero planning stress.",
    video: "", // mp4 URL (Media → upload → copy URL); photos below are the fallback/poster
  },
  heroSlides: [] as { image: string; place: string }[],
  /** Homepage "on Instagram" strip; hidden while empty. video = uploaded MP4 (vertical 9:16), poster = cover image. */
  reels: [] as { video: string; poster: string; caption: string; href: string }[],
  stats: [
    { value: "50K+", label: "Travellers hosted" },
    { value: "9+", label: "Years on the road" },
    { value: "4.5★", label: "Google rating" },
    { value: "2,500+", label: "Trips run" },
  ],
  testimonials: [] as { name: string; text: string; trip?: string }[],
  faqs: [] as { q: string; a: string }[],
  reviewsUrl: "",
  cancellationTable: { columns: windows, rows: emptyRows(["Cancellation charge", "Booking amount", "Remaining amount"]), notes: "" } as PolicyTable,
  paymentTable: { columns: windows, rows: emptyRows(["Booking amount", "50% payment", "75% payment", "100% payment"]), notes: "" } as PolicyTable,
  priceNote: "", // e.g. "+5% GST", shown next to prices
  memories: [] as string[], // traveller photos for the "Memories for life" strip
  team: [] as { name: string; role: string; bio: string; photo: string }[], // About page; section hidden while empty
  gstPercent: 0, // added at checkout on (subtotal − discount)
  bookingsEnabled: true, // off = trip pages show "Enquire" only
};

/** Inside an optional ISO start/end window (for the top bar and offer pop-up). */
export const inWindow = (startsAt: string, endsAt: string, now = Date.now()) =>
  (!startsAt || Date.parse(startsAt) <= now) && (!endsAt || Date.parse(endsAt) > now);

/** A table counts as filled once any cell has text. */
export const tableFilled = (t?: PolicyTable | null) => !!t?.rows.some((r) => r.cells.some((c) => c.trim()));
export type SiteSettings = typeof defaultSettings;

/** Review/listing profiles that aren't social networks (schema sameAs, contact page). */
export const LISTINGS = {
  justdial: "https://www.justdial.com/Ghaziabad/Travel-Devils-Abhay-Khand-4-Indirapuram/011PXX11-XX11-220205151038-C6M9_BZDET",
  linkedin: "https://in.linkedin.com/company/travel-devils",
};

/** Settings address (lines: street…, "Locality, City", "State PIN") → schema.org PostalAddress. */
export function postalAddress(text: string) {
  const lines = text.split(/\n|,(?=[^,]*\d{6}\s*$)/).map((l) => l.trim()).filter(Boolean);
  const last = lines.at(-1) ?? "";
  const pin = last.match(/\b\d{6}\b/)?.[0];
  const region = pin ? last.replace(pin, "").replace(/,\s*$/, "").trim() : undefined;
  const city = lines.length > 2 ? lines.at(-2)!.split(",").at(-1)!.trim() : undefined;
  const street = lines.slice(0, pin ? -1 : undefined).join(", ").replace(new RegExp(`,\\s*${city}$`), "");
  return { "@type": "PostalAddress", streetAddress: street, addressLocality: city, addressRegion: region || undefined, postalCode: pin, addressCountry: "IN" };
}

export const mapsUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Travel Devils, ${address.replace(/\n/g, ", ")}`)}`;

/** The Google rating as typed in Settings → Stats ("4.5★", "Google rating · 1,672 reviews"). */
export function googleRating(stats: { value: string; label: string }[]) {
  const s = stats.find((x) => /google/i.test(x.label));
  return s ? { value: s.value.replace("★", "").trim(), count: s.label.replace(/^google rating\s*·\s*/i, "") } : null;
}
