import type { NextConfig } from "next";

// The public domain. Every other host (website-td.vercel.app, previews) is kept out of search engines.
const prodHost = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.replace(/^www\./, "") : null;

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" }, // clickjacking only; a full CSP would need Razorpay/inline allowances
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Old WordPress URLs (from traveldevils.in/wp-sitemap.xml, Sep 2026) → new pages, so rankings carry over at launch.
const IN = "/backpacking-trips/india", WK = "/weekend-getaways/india", INTL = "/international-trips/international", LADAKH = "/biking-trips/india/ladakh";
const oldSite: [string, string][] = [
  // trips: /trips/:slug redirects on to each trip's canonical URL
  ["/trip/chakrata-1-nights-2-days", `${WK}/uttarakhand/chakrata`],
  ["/trip/leh-to-leh", "/biking-trips/india/ladakh/leh-to-leh-turtuk-6n7d"],
  ["/backpacking-trips/india/ladakh/leh-to-leh", "/biking-trips/india/ladakh/leh-to-leh-turtuk-6n7d"],
  ["/trip/meghalya", `${IN}/meghalaya/meghalaya`],
  ["/trip/jibhi", `${WK}/himachal-pradesh/jibhi-tirthan`],
  // straight to the trip, so old links don't hop twice
  ["/trip/:slug(auli|kanatal-tehri|mukteshwar-kainchi-dham)", `${WK}/uttarakhand/:slug`],
  ["/trip/:slug(jaisalmer|udaipur-kumbhalgarh)", `${WK}/rajasthan/:slug`],
  ["/trip/chopta-tungnath", "/treks/india/uttarakhand/chopta-tungnath"],
  ["/trip/kashmir", `${IN}/jammu-and-kashmir/kashmir`],
  ["/trip/winter-spiti", `${IN}/spiti/winter-spiti`],
  ["/trip/goa", "/backpacking-trips"], // no Goa trip is published
  ["/trip/:slug(thailand|vietnam)", `${INTL}/:slug`],
  ["/trip/:slug", "/trips/:slug"],
  // destinations
  ["/backpacking-trips/india/ladakh", LADAKH], // no backpacking trips there, only bike trips
  ["/destinations/india/ladakh/:rest*", LADAKH],
  ["/destinations/india/jammu-kashmir", `${IN}/jammu-and-kashmir`],
  ["/destinations/india/meghalaya", `${IN}/meghalaya`],
  ["/destinations/india/goa", "/backpacking-trips"],
  ["/destinations/india/spiti", `${IN}/spiti`],
  ["/destinations/india/:place(chakrata|mukteshwar|kanatal-tehri|chopta-tungnath|auli)", `${WK}/uttarakhand`],
  ["/destinations/india/:place(jaisalmer|udaipur)/:rest*", `${WK}/rajasthan`],
  ["/destinations/thailand", `${INTL}/thailand`],
  ["/destinations/sri-lanka", `${INTL}/sri-lanka`],
  ["/destinations/vietnam", `${INTL}/vietnam`],
  // exact only: /destinations/{state} is a live page
  ["/destinations", "/upcoming-trips"],
  ["/destinations/india", "/upcoming-trips"],
  ["/destination/:rest*", "/upcoming-trips"],
  ["/destination-2/:rest*", "/upcoming-trips"],
  ["/trip_duration/:rest*", "/upcoming-trips"],
  ["/trip-types/:rest*", "/upcoming-trips"],
  ["/trip-difficulty/:rest*", "/upcoming-trips"],
  ["/upcomingtrips/:rest*", "/upcoming-trips"],
  ["/trip-types-2", "/upcoming-trips"],
  ["/trip-search-result/:rest*", "/search"],
  ["/trip-search-result-2", "/search"],
  ["/domestic-trips", "/upcoming-trips"],
  ["/tour", "/upcoming-trips"],
  // old category pages by state/country
  ["/backpacking-trips/goa", "/backpacking-trips"],
  ["/backpacking-trips/ladakh", LADAKH],
  ["/backpacking-trips/meghalaya", `${IN}/meghalaya`],
  ["/backpacking-trips/jammu-kashmir", `${IN}/jammu-and-kashmir`],
  ["/backpacking-trips/himachal", `${IN}/spiti`],
  ["/backpacking-trips/uttarakhand", `${WK}/uttarakhand`],
  ["/backpacking-trips/rajasthan", `${WK}/rajasthan`],
  ["/backpacking-trips/:place(delhi|karnataka|kerala|sikkim|tamil-nadu)", "/backpacking-trips"],
  ["/international-trips/thailand", `${INTL}/thailand`],
  ["/international-trips/vietnam", `${INTL}/vietnam`],
  ["/international-trips/sri-lanka", `${INTL}/sri-lanka`],
  ["/international-trips/bali", `${INTL}/bali`],
  ["/international-trips/dubai", `${INTL}/dubai`],
  ["/international-trips/:place(bhutan|india|maldives|singapore|andaman)", "/international-trips"],
  // pages
  ["/about-us", "/about"],
  ["/contact-us", "/contact"],
  ["/faq", "/contact"],
  ["/tour-guider", "/about"],
  ["/:p(terms-and-conditions|terms-and-conditions-2|terms-conditions)", "/terms-and-condition"],
  ["/privacy-policy-2", "/privacy-policy"],
  ["/return-policy", "/refund-policy"],
  ["/:p(my-account|my-account-3|wishlist|travellers-information|travellers-information-2)", "/account"],
  ["/:p(checkout|cart|shop|wp-travel-engine-cart|wp-travel-engine-cart-2|wp-travel-engine-checkout|thank-you|thank-you-2|enquiry-thank-you-page|enquiry-thank-you-page-2|activities-2|destination-2-2|test|test-2)", "/"],
  // WordPress demo posts and archives
  ["/:p(hello-world|the-top-10-places-to-traveling-in-the-world-with-your-family|enrich-your-mind-envision-your-future-education-for-success|exploring-the-green-spaces-of-realar-residence|the-whimsically-named-egg-canvas-brainchesiko)", "/blog"],
  ["/category/:rest*", "/blog"],
  ["/tag/:rest*", "/blog"],
];

const nextConfig: NextConfig = {
  turbopack: { root: __dirname }, // a stray lockfile in the home dir confuses root detection
  // Vercel resizes photos to the size each card actually needs (WebP) and keeps every version cached for a month.
  // Kept lean on purpose so it stays inside the plan's image allowance: one format, one quality, few widths,
  // and no query strings (so nobody can mint endless variants). The free plan once ran out of this and went offline.
  images: {
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256, 384],
    qualities: [70],
    minimumCacheTTL: 2678400, // 31 days
    localPatterns: [{ pathname: "/**", search: "" }],
  },
  // /uploads/* is served by app/uploads/[...path]/route.ts (Supabase bucket in production), so Vercel's CDN can cache it.
  async redirects() {
    // Keep old links and anything Google indexed working.
    return [
      // www → bare domain (one canonical host)
      ...(prodHost ? [{ source: "/:path*", has: [{ type: "host" as const, value: `www.${prodHost}` }], destination: `https://${prodHost}/:path*`, permanent: true }] : []),
      { source: "/backpacking-trips/india/meghalaya/meghalya", destination: "/backpacking-trips/india/meghalaya/meghalaya", permanent: true },
      // Old WordPress corporate URL (traveldevils.in/corporate-trip/) and the draft CMS page both land on the corporate page.
      { source: "/corporate-trip", destination: "/corporate-trips", permanent: true },
      { source: "/corporate-program", destination: "/corporate-trips", permanent: true },
      // Chopta Tungnath moved from Weekend Getaways to Himalayan Treks (Oct 2026).
      { source: "/weekend-getaways/india/uttarakhand/chopta-tungnath", destination: "/treks/india/uttarakhand/chopta-tungnath", permanent: true },
      // Christmas & New Year pages are down until next season. Temporary on purpose: browsers keep permanent ones.
      // To bring them back, delete this line, unhide the menu item (lib/nav-config.ts) and restore the sitemap line.
      { source: "/:page(christmas-new-year-trips|christmas-and-new-year-trips-and-treks)", destination: "/upcoming-trips", permanent: false },
      ...oldSite.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      ...(prodHost ? [{
        source: "/:path*",
        missing: [{ type: "host" as const, value: `(www\\.)?${prodHost.replace(/\./g, "\\.")}` }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      }] : []),
      { source: "/uploads/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] },
      // neuters scripts in SVGs opened directly
      { source: "/uploads/:path(.*\\.svg)", headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; sandbox" }] },
    ];
  },
};

export default nextConfig;
