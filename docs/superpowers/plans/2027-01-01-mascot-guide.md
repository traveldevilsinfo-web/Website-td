# Mascot guide (step 1) Implementation Plan

**Goal:** the mascot sits in the corner of the site and opens a buttons-only trip guide.
**Architecture:** a small client component in the site layout; the panel and its data (`GET /api/guide`) load on first open. The existing WhatsApp button stays in the page and is only restyled by CSS while the mascot is there.
**Spec:** `docs/superpowers/specs/2026-12-31-mascot-guide-design.md`. Execution: inline, one branch, one preview.

## Global constraints
No migration, no lead, nothing typed is stored. No group or batch size. No price on quote-only trips. Not on checkout, login or account. No merge without the owner's yes.

## Review focus
1. Data fails or is slow: links and WhatsApp still work.
2. Offer pop-up or another dialog open: no wave over it.
3. Game switched off: five buttons, no empty gap.
4. No Friday departures: only the link to all departures.
5. Admin switch off: today's buttons, unchanged.

## Tasks
1. **Shared rules** (`lib/guide.ts`, `lib/trip-answer.ts`, test in `lib/checks.mts`): `guideChat(topic, path, number): string`, `guideFaqs(faqs)`, `leavingFrom(trips, departures): {t, d, price}[]` moved out of `FridayCards`, which then uses it.
2. **Data** (`app/api/guide/route.ts`): `GuideData = { friday, countries, faqs }`.
3. **Corner and panel** (`components/MascotGuide.tsx`, `components/GuidePanel.tsx`, `usePostcard()` in `components/MysteryPostcard.tsx`, CSS, layout, `guide_opened` in `lib/track.ts`).
4. **Admin switch** (`guide: true` in `defaultSettings`, settings page, save action).
5. **Checks:** test, lint, types, build; 390 and 1440 px; keyboard; reduced motion; switch off; game off; data failure.
