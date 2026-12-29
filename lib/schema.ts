// Structured data (JSON-LD) shared by the public pages. URLs must be absolute.
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const abs = (u: string) => (/^https?:\/\//.test(u) ? u : SITE + u);

/** Points at the full business record on the homepage. */
export const orgRef = { "@type": "TravelAgency", "@id": `${SITE}/#org`, name: "Travel Devils", url: SITE };

/** Google needs a link on every step except the last, so a step without one is left out. */
export const breadcrumbs = (crumbs: { label: string; href?: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: crumbs.filter((c, i) => c.href || i === crumbs.length - 1)
    .map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href && { item: abs(c.href) }) })),
});

export const itemList = (name: string, items: { title: string; href: string }[]) => ({
  "@context": "https://schema.org", "@type": "ItemList", name, numberOfItems: items.length,
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.title, url: abs(x.href) })),
});

/** Props for <script>. "<" is escaped so text from admin can't close the tag. */
export const jsonLdScript = (data: unknown) => ({ type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") } });
