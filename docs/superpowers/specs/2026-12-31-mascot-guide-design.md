# Mascot guide (step 1): design

**Why:** give the Travel Devils mascot a useful job. Visitors get to the right trip or to a person faster, and the brand gets a face. Later steps (fun moments, AI chat, use off the website) are separate.

**Goals:** reach a trip, a policy or WhatsApp in two taps. No slower pages.
**Non-goals:** typed chat, AI, roaming, live 3D, database changes.
**Failure looks like:** fewer WhatsApp chats, a covered Book button, a wrong price or refund answer.

## Approaches
1. **Buttons only (picked by the owner):** no running cost, cannot invent an answer.
2. AI chat: free typing, but a cost per chat and wrong-answer risk. Can be added to the same panel later.
3. Roaming mascot with no job: fun, but covers content.

Display: ready-made WebP pictures, not live 3D. Measured: still 5 KB, 30-frame wave about 135 KB at 224 px, against 2.6 MB for the 3D file plus its viewer.

## Corner
- Mascot in an 84 px white circle where the WhatsApp button is now. No separate WhatsApp button beside it (owner, 1 Jan 2027): WhatsApp is inside the guide.
- The gift box leaves the corner. The game opens from "Play and win" in the panel, only when the game is on in Admin.
- Every visit (owner, 1 Jan 2027): soon after arriving, a wave and "Hi! I'm Hopper. Welcome to Travel Devils" for 5 seconds. Then still. Words only with reduced motion or data saver. Never over an open dialog.
- Every tap (owner, 1 Jan 2027): the mascot acts a mood in the panel, one per topic, and another when tapped itself. Still picture with reduced motion.
- Trip pages on phones: hidden, as the gift and WhatsApp buttons are today, so the booking bar stays clear.
- Checkout, login, account: no mascot. Today's WhatsApp button stays as it is.

## Panel
Bottom sheet on phones, card above the corner on computers. Native `<dialog>`: Escape, outside tap and × close it; focus returns to the mascot. The panel code (3 KB) comes with the page so a tap works on a weak signal; its answers load on first open.

| Button | Shows |
|---|---|
| Find a trip | 1N/2D, 2N/3D, 3N/4D, longer (existing pages), and a place box that opens the existing search |
| This Friday | Up to 3 trips from Delhi NCR with that date's price, using the same rules as the home page row; link to all departures. None leaving: only the link |
| Go abroad | Countries that have published trips, link to the international page |
| My booking | Links to account, cancellation, refund and payment pages. It never states an amount itself |
| Quick questions | The FAQs from Admin, except group size |
| Play and win | Opens Mystery Postcard |

"Talk to a person on WhatsApp" is always at the bottom, with the topic already typed. After "Go abroad", and on international pages, it uses the international number.

## Rules
- Prices and dates come from live trips. No prices on quote-only private trips. No batch or group size.
- Nothing typed or tapped is stored. No lead is created. One new count: guide opened (no personal details, not on private pages).
- If data fails to load, the panel still shows its links and WhatsApp.

## Admin
Settings gets one "Mascot guide" switch, on by default. Off brings back today's WhatsApp and gift buttons exactly. It is stored with the existing site settings, so no migration.

## Builder's calls
The mascot is called Hopper (owner, 1 Jan 2027). Pictures are made from the owner's 3D file; the 3D file itself is not published.

## Checks
Unit test for topic to WhatsApp text and number. Full test, lint, types, build. 390 and 1440 px, keyboard, reduced motion, guide switched off. Compare WhatsApp taps two weeks before and after launch.

## Booking confirmed (1 Jan 2027)

Hopper replaces the 🎉 on `/booking/confirmed/<code>` and jumps for joy, only when the booking is confirmed. Waiting, pending and cancelled bookings keep their plain icon. Mascot switched off in Admin: 🎉 again. Nothing about payments or bookings changes.

## Page not found and empty search (1 Jan 2027)

Hopper looks around, then smiles and waves, above links to upcoming trips and trips abroad and up to three trips leaving this Friday (from `/api/guide`, read in the browser because the 404 page travels with every page). None leaving: no list. Mascot switched off in Admin: the links and trips stay, without Hopper.
