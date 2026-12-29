/**
 * Written guides for /destinations/{place}. A place page stays out of Google until its guide is here.
 * Everything below comes from our own trip pages: if an itinerary changes, change it here too. Prices and dates are
 * left out on purpose; the table above the guide always shows the current ones.
 */
export type PlaceGuide = { title: string; h1: string; description: string; intro: string; content: string };

const HP = "/weekend-getaways/india/himachal-pradesh", BP = "/backpacking-trips/india/himachal-pradesh", TREK = "/treks/india/himachal-pradesh", RJ = "/weekend-getaways/india/rajasthan";

export const PLACE_GUIDES: Record<string, PlaceGuide> = {
  kasol: {
    title: "Kasol Trips from Delhi: Kheerganga, Tosh and Chalal",
    h1: "Kasol trips from Delhi",
    description: "Compare our Kasol group trips from Delhi: Kheerganga camping, a night in Tosh, or Kasol with Manali or Jibhi. Dates, prices and what each route covers.",
    intro: "Cafes and a riverside market at 5,180 ft, with Kheerganga, Tosh and Chalal a walk or a short drive away.",
    content: `## Kasol, Tosh or Kheerganga?

Kasol is the base. What changes from trip to trip is where you sleep on the second night.

- **You want to trek:** the [Kasol Kheerganga Trek](${TREK}/kasol-kheerganga-trek) walks about 12 km one way from Barshaini, through forest along the Parvati River, to a camp at 9,700 ft. It is rated easy to moderate.
- **You want a village, not a trek:** [Kasol Tosh](${HP}/kasol-tosh) swaps the climb for a night in Tosh, at 7,900 ft. It is about 20 km from Kasol, and the taxi from Barshaini to Tosh bridge is included.
- **You want both:** [Kasol, Kheerganga & Tosh](${BP}/kasol-kheerganga-tosh) adds one more night and does the trek first, then Tosh.

## What you do in Kasol itself

Every trip that stays in Kasol leaves time for the market and the cafes. The usual walk is to Chalal, a village on a 3 km riverside trail. Manikaran Sahib Gurudwara, known for its hot springs, is the other regular stop, mostly on the way home.

## Kasol with somewhere else

If Kasol alone feels short, three routes join it to another valley. [Jibhi, Tirthan & Kasol](${BP}/jibhi-tirthan-kasol) spends two nights in Jibhi and one in Kasol. The [Manali, Solang & Kasol](${BP}/manali-sissu-kasol-3n4d) trip spends two nights in Manali first. On the shorter [Manali, Sissu & Kasol](${HP}/manali-sissu-kasol) trip both nights are in Manali, and Kasol is a stop on the last day.

## A bigger trek from Kasol

The [Sar Pass Trek](${TREK}/sar-pass-trek) starts and ends in Kasol and crosses 13,800 ft. It runs from April to June, when there is snow on the route. You travel to Kasol yourself for this one.

## Before you book

Most of these trips leave Delhi in the evening and reach Kasol the next morning. You can also join from Chandigarh. Nights at Kheerganga are cold, so pack a warm jacket, thermals and proper shoes. Carry a government photo ID: nobody boards without one.`,
  },
  manali: {
    title: "Manali Trips from Delhi: Solang, Sissu and Kasol",
    h1: "Manali trips from Delhi",
    description: "Manali group trips from Delhi, from a two-night weekend to five days with Kasol, Tosh or Jibhi, plus Ladakh road trips through Manali. Compare dates and prices.",
    intro: "Old Manali and Solang on a weekend, or the first stop on a longer road through Lahaul, Parvati Valley or Ladakh.",
    content: `## Day one is the same, the rest is not

On our Himachal trips the first day in Manali covers Hadimba Temple, Old Manali and Mall Road. After that the routes split.

**Through the Atal Tunnel.** Most trips spend the second day in Solang Valley and Sissu, on the far side of the tunnel. Zorbing, ATV rides, skiing and other activities there are paid for on the spot, and depend on the season.

**Further into Lahaul.** [Manali, Jispa & Sissu](${HP}/manali-jispa) keeps going past Keylong and Jispa to Baralacha Pass and Suraj Taal lake, weather permitting, and camps in Keylong for a night. Choose it if you like long mountain drives.

## Two nights, three nights or four

- **Two nights:** [Manali, Sissu & Kasol](${HP}/manali-sissu-kasol) stays in Manali both nights and stops at Manikaran and Kasol market on the way home.
- **Three nights:** [Manali, Solang & Kasol](${BP}/manali-sissu-kasol-3n4d) adds a proper night in Kasol and the walk to Chalal.
- **Four nights:** pick your last stop. [Tosh](${BP}/manali-kasol-tosh-4n5d) is a village stay, [Kheerganga](${BP}/manali-kasol-kheerganga-4n5d) is a 5 to 6 hour trek with a night in camp, and [Jibhi](${BP}/manali-kasol-jibhi-4n5d) ends with the walk to Serolsar Lake from Jalori Pass.

## Manali as a starting point

The [Hampta Pass Trek](${TREK}/hampta-pass-trek) begins and ends here. It takes four nights and five days, crosses 14,100 ft and runs from May to September. The third day, over the pass, is about 10 hours of walking.

The longest trips in the table are Ladakh road trips that pass through Manali on the way up or down. They run in the warmer months, by bike or SUV.

## Getting there

The Himachal trips leave Delhi in the evening and reach Manali the next morning, with a dinner halt on the way that is not included in the price. Pickup from Chandigarh is available too.`,
  },
  jibhi: {
    title: "Jibhi Trips from Delhi: Jalori Pass and Tirthan Valley",
    h1: "Jibhi trips from Delhi",
    description: "Jibhi group trips from Delhi with Jalori Pass, Serolsar Lake, Raghupur Fort and Tirthan Valley. Compare the weekend trip with longer routes, dates and prices.",
    intro: "A quiet village base for waterfalls, forest walks and Jalori Pass.",
    content: `## Which walk do you want?

Jibhi trips are built around short day walks, and each route picks a different one from Jalori Pass.

- **Raghupur Fort:** on the weekend trip, [Jibhi, Jalori & Tirthan Valley](${HP}/jibhi-tirthan). You walk up from Jalori Pass for an all-round view of the Kullu and Mandi side, then stop at Shoja if there is time.
- **Serolsar Lake:** on the longer trips. It is a 4 km walk from Jalori Pass on a narrow path between tall trees, and in winter it can be a snow walk.
- **Choiee Waterfall:** in Tirthan Valley, on the weekend trip, on [Jibhi, Tirthan & Kasol](${BP}/jibhi-tirthan-kasol) and on [McLeodganj, Bir & Jibhi](${BP}/mcleodganj-bir-jibhi-4n5d).

Jalori Pass depends on the weather. If the road is shut, the plan for that day may change.

## In the village

Jibhi Waterfall and the riverside spot known as Mini Thailand fill the slower hours. Evenings are usually a bonfire with music at the stay, and dinner is included on every night you spend in Jibhi with us.

## How many nights in Jibhi?

The weekend trip gives you two nights here and nothing else to rush to. [Jibhi, Tirthan & Kasol](${BP}/jibhi-tirthan-kasol) also gives you two nights, then moves to Kasol for one. [McLeodganj, Bir & Jibhi](${BP}/mcleodganj-bir-jibhi-4n5d) ends with two nights here. On [Manali, Kasol & Jibhi](${BP}/manali-kasol-jibhi-4n5d) it is a single night at the end of a busy trip, so choose that one for variety, not for rest.

## Who it suits

Pick Jibhi if you want a small base with short walks. If cafes and a market matter more to you, look at [Kasol](/destinations/kasol). The weekend trip leaves Delhi in the evening, reaches Jibhi the next morning and brings you back early on Tuesday.`,
  },
  mcleodganj: {
    title: "McLeodganj Trips from Delhi: Triund, Bhagsu and Bir",
    h1: "McLeodganj trips from Delhi",
    description: "McLeodganj group trips from Delhi: camp at Triund, go on to Bir Billing, or do both. Compare length, dates and prices, and see what each plan covers.",
    intro: "Bhagsu Waterfall, the flea market and the Dalai Lama Temple, and Triund a day's walk away.",
    content: `## Triund, Bir or both

All four trips give you a first day in McLeodganj. The choice is what follows.

**[McLeodganj & Triund Trek](${TREK}/mcleodganj-triund-trek)** is for people who came to walk. The trek is 9 km, rated easy to moderate, and reaches about 9,350 ft. You sleep in camp at Triund and walk down the next day, finishing around 2 PM.

**[McLeodganj & Bir Billing](${HP}/mcleodganj-bir-billing)** has no trek. You drive to Bir past Dharamshala's cricket stadium, the Palampur tea gardens and Baijnath Temple, and visit the Billing take-off site on the last day.

**[McLeodganj, Triund & Bir](${BP}/mcleodganj-triund-bir)** needs one more night and fits in both.

**[McLeodganj, Bir & Jibhi](${BP}/mcleodganj-bir-jibhi-4n5d)** is the long one: a night here, a night camping in Bir, then two nights in Jibhi.

## A day in McLeodganj

You arrive in the morning, check in and rest first. The afternoon goes to Bhagsu Waterfall, the flea market and the cafes. Two of the trips also list the Dalai Lama Temple. Tibetan food is easy to find, and worth leaving room for.

## Is Triund hard?

It is rated easy to moderate. The path climbs through pine forest and meadows, with the Dhauladhar range on one side and Kangra Valley on the other. Nights in camp are cold. Bring a warm jacket, thermals, gloves and shoes with grip, and carry only a small daypack.

## Good to know

Trips leave Delhi in the evening. You can join from Chandigarh on all but the Jibhi route. Paragliding at Billing is never part of the trip price: you pay for it separately if you decide to fly. See the [Bir Billing page](/destinations/bir-billing) for more on that side of the trip.`,
  },
  "bir-billing": {
    title: "Bir Billing Trips from Delhi: Paragliding and Barot",
    h1: "Bir Billing trips from Delhi",
    description: "Bir Billing group trips from Delhi, with Barot Valley, McLeodganj, Triund or Jibhi. How paragliding works on our trips, and dates and prices for each.",
    intro: "Take off from Billing, land in Bir, and spend the rest of the day between the monastery and the cafes.",
    content: `## How paragliding works on our trips

Billing is the take-off site and Bir is where you land. The flight takes about 15 to 30 minutes. Three things to know:

1. **It is not in the trip price.** You pay for it separately if you choose to fly.
2. **It is on one morning.** Every trip here has a single slot, so there may not be a second chance if the weather is poor.
3. **You can skip it.** The group still visits, and Bir has enough to fill the time: Chokling Monastery, the market and the cafes.

## Pair it with Barot

[Bir Billing & Barot Valley](${HP}/bir-barot) is the only one of our trips that goes to Barot. The first day is Lapas Waterfall, the Shanan hydel dam and the riverside cafes beside it. The second is Rajgunda Valley, with its meadows and wooden houses, before you drive to Bir for the night. It is the choice if you want a valley instead of a second hill town.

## Pair it with the Dharamshala side

- [McLeodganj & Bir Billing](${HP}/mcleodganj-bir-billing): two nights, one in each town.
- [McLeodganj, Triund & Bir](${BP}/mcleodganj-triund-bir): three nights, with a camp at Triund in the middle and a homestay in Bir.
- [McLeodganj, Bir & Jibhi](${BP}/mcleodganj-bir-jibhi-4n5d): four nights. In Bir you sleep in camp and watch the sunset from there.

On the first two you pass the Palampur tea gardens and Baijnath Temple on the way to Bir.

## Where Bir falls in the plan

On three of the four trips Bir is the last stop: you fly in the morning, spend the day in town and leave in the evening. On the Jibhi route it is in the middle, so you drive on after flying.

The trips start from Delhi. You can join from Chandigarh on all but the Jibhi route.`,
  },
  udaipur: {
    title: "Udaipur Trips from Delhi NCR: Kumbhalgarh, Jawai, Mount Abu",
    h1: "Udaipur trips from Delhi NCR",
    description: "Three Udaipur group trips from Delhi NCR: Kumbhalgarh Fort, a Jawai leopard safari or Mount Abu. Compare drives, dates and prices before you pick.",
    intro: "Two nights by the lakes, and one big day out: a fort, a leopard safari or a hill station.",
    content: `## Same city, three different days out

All three trips are two nights and three days, with both nights in an Udaipur hotel. The difference is the day you leave the city.

| | [Kumbhalgarh](${RJ}/udaipur-kumbhalgarh) | [Jawai](${RJ}/udaipur-jawai) | [Mount Abu](${RJ}/udaipur-mount-abu) |
| --- | --- | --- | --- |
| Main sight | A UNESCO-listed hill fort with a 38 km wall | Leopard safari by jeep | Dilwara Jain Temples and Nakki Lake |
| Drive from Udaipur | On the way home, on day 3 | 3 to 4 hours each way, on day 2 | 4 to 5 hours each way, on day 2 |
| Starts from | Gurugram | Gurugram | Delhi NCR |

**Least driving:** Kumbhalgarh, because the fort is visited after you check out. **Wildlife:** Jawai, where the jeep safari is included. A sighting is never certain. **Temples and a hill town:** Mount Abu, but it is the longest day on the road.

## In the city

Each trip covers Lake Pichola, the City Palace, Jagdish Temple and Gangaur Ghat, along with Saheliyon ki Bari and Fateh Sagar Lake. In the evening you can watch the folk show at Bagore ki Haveli, from 7 to 8 PM, or go to the flea market instead. The Jawai and Mount Abu trips also go up to Bahubali Hills above Badi Lake.

Food is part of the plan. Dinners at the hotel are included on both nights, and the group stops at the Fateh Sagar market for local snacks, which you pay for.

## Travel

You travel overnight in an AC vehicle and arrive in the morning. The return leaves on the third evening and gets you back the next day. Pickup is in Gurugram for two of the trips, so check the starting point if you live in Delhi, Noida or Ghaziabad.`,
  },
  "yulla-kanda": {
    title: "Yulla Kanda: Two Group Treks to the Krishna Temple Lake",
    h1: "Yulla Kanda treks",
    description: "Yulla Kanda in Kinnaur, trekked as a two-night trip or with a night in Kalpa. Height, distance, day-by-day effort and how to choose between the two.",
    intro: "A Krishna temple beside a mountain lake in Kinnaur, at 12,780 ft.",
    content: `## The trek in numbers

- **Highest point:** 12,780 ft
- **Distance:** 24 km there and back
- **Main climb:** about 10 km from Yulla village, 4 to 6 hours
- **Grade:** easy to moderate
- **Night on the trail:** one, in tents at the base camp

The path starts at Yulla village, a short drive from Tapri. It rises through open meadows to a lake with a temple beside it, known as the highest Krishna temple in the world. A packed lunch comes along for the climb.

## Two nights or three?

Both trips begin the same way: overnight from Delhi, a rest day at a hotel in Tapri, then the climb.

The **[Yulla Kanda Trek](${TREK}/yulla-kanda-trek)** has two nights. You camp first and walk to the temple early the next morning, then come all the way down and leave for Delhi that evening. It is a long last day.

The **[Yulla Kanda & Kalpa Trek](${TREK}/yulla-kanda-kalpa-trek)** has three. You reach the temple on the day of the climb and camp afterwards. The next day you go down and drive to Kalpa for Roghi village and the Kinnaur Kailash viewpoint, and sleep in a hotel before the drive back.

If you can spare the extra day, the second one is less rushed at the end.

## Is it a good first trek?

It can be, if you already walk regularly. The height is what needs respect, so both plans keep the first day free. Drink plenty of water, walk slowly and tell your trip captain early if you get a headache.

You can have your backpack carried for ₹250 per bag per day, which is not part of the trip price. Pack a warm jacket, thermals, gloves and shoes you have already worn in.`,
  },
};
