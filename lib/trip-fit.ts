/**
 * Walking level and "who it suits / who should skip it" for each trip, by slug.
 * Every line comes from the trip's own page (itinerary, FAQs, inclusions). If an itinerary changes, change it here too.
 * A trip that isn't listed simply shows no walking line and no "who it suits" block.
 */
export type TripFit = { walk: string; suits: [string, string]; skip: [string, string]; months?: string };

const HEALTH = "You have a health condition your doctor hasn't cleared for this: it's high altitude with very few medical facilities.";
const LEH_EARLY = "You can't reach Leh at least a day early: everyone needs that time to acclimatise.";

export const TRIP_FIT: Record<string, TripFit> = {
  // Weekend getaways
  auli: {
    walk: "No trek",
    suits: ["You want to see Auli and its Nanda Devi views in one weekend.", "You'd like to try skiing or snowboarding, at your own cost."],
    skip: ["You expect ski gear or the 4x4 ride in the price: both are extra.", "You want more than a day at Auli: Day 2 is the only one."],
  },
  "badrinath-mana-village": {
    walk: "No trek",
    suits: ["You want Badrinath darshan and Mana Village with the driving handled.", "You'd like stops at Haridwar, Devprayag and Dhari Devi on the way."],
    skip: ["You want an unhurried yatra: this fits long drives into three days.", "You need pickup from Delhi: it starts from Noida."],
  },
  "bir-barot": {
    walk: "No trek",
    suits: ["You want Barot Valley and Bir in one weekend.", "You'd like to paraglide at Billing, at your own cost."],
    skip: ["You want two nights in one place: you sleep in Barot, then in Bir.", "You want to see McLeodganj: the McLeodganj & Bir Billing trip goes there."],
  },
  chakrata: {
    walk: "One 5 km hike, to Budher Cave",
    suits: ["You only have a weekend: it's one night away.", "You want a light hike, a waterfall and a bonfire evening."],
    skip: ["You want to do nothing: both days have a plan.", "You can't sleep on the road: you travel overnight both ways."],
  },
  "harsil-valley-gartang-gali": {
    walk: "Two short treks of 2.5 km each",
    suits: ["You want short walks, not a full trek.", "You want to see the upper Bhagirathi valley and stay in Harsil both nights."],
    skip: ["You're going in winter for Gangotri Temple or Gartang Gali: both are shut then.", "You need a stay right by the road: there's a 500-metre walk up to the homestay."],
  },
  jaisalmer: {
    walk: "No trek",
    suits: ["You want the desert: the bonfire, camel ride and jeep dune bashing are all included.", "You like forts and history: Jaisalmer Fort, Longewala and Kuldhara are on the plan."],
    skip: ["Long road trips aren't for you: it's an overnight drive each way.", "You don't like camps: you sleep in the desert at Sam."],
  },
  "jibhi-tirthan": {
    walk: "Two treks: Choiee Waterfall and Raghupur Fort",
    suits: ["You want two treks in one weekend.", "You'd rather keep one base: both nights are in Jibhi."],
    skip: ["You don't want to trek two days in a row.", "You want Kasol too: Jibhi, Tirthan & Kasol adds it."],
  },
  "kanatal-tehri": {
    walk: "No trek; an adventure course at the camp",
    suits: ["You want a light adventure weekend: zip line, Burma bridge and sky cycling are included.", "You want time at Tehri Lake."],
    skip: ["You expect water sports in the price: you pay for them at the lake.", "You'd rather sleep in a hotel than at a campsite."],
  },
  "kasol-tosh": {
    walk: "No trek; a 3 km walk to Chalal",
    suits: ["You want the Parvati Valley without the climb to Kheerganga.", "You'd like a night in Tosh, a village at 7,900 ft."],
    skip: ["You came to trek: the Kasol Kheerganga Trek does that.", "You want a hotel both nights: in Tosh it may be a homestay."],
  },
  "manali-jispa": {
    walk: "No trek; long mountain drives",
    suits: ["You love mountain roads: the Atal Tunnel, Keylong, Jispa and on towards Baralacha Pass.", "You're happy with a night in camp at Keylong."],
    skip: ["You get car sick: Day 2 is a long day on the road.", "You'd be let down without Baralacha Pass: it depends on the weather."],
  },
  "manali-sissu-kasol": {
    walk: "No trek",
    suits: ["You want Manali's best-known places in one weekend.", "You'd rather keep one hotel: both nights are in Manali."],
    skip: ["You want to stay in Kasol: it's a stop on the last day.", "You expect adventure activities in the price: Solang and Sissu ones are extra."],
  },
  "mcleodganj-bir-billing": {
    walk: "No trek",
    suits: ["You like cafes, monasteries and tea gardens.", "You'd like to paraglide at Billing, at your own cost."],
    skip: ["You want to trek to Triund: the McLeodganj & Triund Trek does that.", "You want two nights in one place: you sleep in McLeodganj, then in Bir."],
  },
  "mukteshwar-kainchi-dham": {
    walk: "One 1.5 km hike to a waterfall",
    suits: ["You want to visit Kainchi Dham over a weekend.", "You like a light plan: the only hike is 1.5 km."],
    skip: ["You want to see both Nainital and Bhimtal: the group visits one of them.", "You want a full day at Kainchi Dham: it shares Day 2 with sightseeing."],
  },
  "shangarh-sainj-valley": {
    walk: "One small meadow trek and a 1 km hike",
    suits: ["You want meadows, wooden temples and short walks.", "You don't need a packed plan: each day has one or two main stops."],
    skip: ["You want a big trek: the walks here are short.", "You need a hotel: it may be a homestay."],
  },
  "udaipur-jawai": {
    walk: "No trek",
    suits: ["You want a jeep safari in leopard country: it's included.", "You like lakes and palaces: two of the three days are in Udaipur."],
    skip: ["You want a sure leopard sighting: nobody can promise one.", "You need pickup from Delhi: it starts from Gurugram."],
  },
  "udaipur-kumbhalgarh": {
    walk: "No trek; walking around forts and palaces",
    suits: ["You like forts and palaces: City Palace and Kumbhalgarh are both on the plan.", "You want time in Udaipur: two of the three days are there."],
    skip: ["You need pickup from Delhi: it starts from Gurugram.", "Overnight road journeys tire you: there's one each way."],
  },
  "udaipur-mount-abu": {
    walk: "No trek",
    suits: ["You want Udaipur and Mount Abu in one weekend.", "You'd rather not repack: you come back to the same hotel in Udaipur."],
    skip: ["You don't want a long day in the vehicle: Mount Abu is 4 to 5 hours each way.", "You want to stay in Mount Abu: it's a day trip."],
  },

  // Backpacking trips
  "jibhi-tirthan-kasol": {
    walk: "Two short treks (one is 4 km) and a 3 km riverside walk",
    suits: ["You want forest walks and waterfalls first, cafes at the end.", "You'd like a slower start: two of the three nights are in Jibhi."],
    skip: ["You want to see Manali: this route doesn't stop there.", "You want a long stay in Kasol: you get one night."],
  },
  kashmir: {
    walk: "No trek",
    suits: ["You want Srinagar, Gulmarg, Sonmarg and Pahalgam in one trip.", "You'd like a houseboat night: a 1-hour shikara ride is included."],
    skip: ["Long road days wear you out: it's an overnight bus to Jammu, then the drive to Srinagar.", "You expect the gondola or pony rides in the price: both are extra."],
  },
  "kasol-kheerganga-tosh": {
    walk: "12 km trek to Kheerganga (moderate), then back down the next day",
    suits: ["You want the Kheerganga trek and a night in Tosh in one trip.", "You're fine sleeping in a camp for a night."],
    skip: ["You don't want to trek: Day 2 is 12 km on foot.", "You feel the cold: nights at Kheerganga are cold."],
  },
  kedarnath: {
    walk: "19-20 km trek up to the temple, then back down the next day",
    suits: ["You want to walk to Kedarnath with the road travel and stays sorted.", "You can keep going all day: the trek up is 19-20 km."],
    skip: ["You can't manage a long climb: helicopter tickets are separate, and you book them yourself.", "You want slow days: the drive, the climb and the way down fill all four."],
  },
  "manali-kasol-jibhi-4n5d": {
    walk: "4 km trek to Serolsar Lake and a short hike to Chalal",
    suits: ["You want Manali, Kasol and Jibhi in one trip.", "You like waking up somewhere new."],
    skip: ["You want to stay put: there are three bases in four nights.", "You expect Solang activities in the price: they're extra."],
  },
  "manali-kasol-kheerganga-4n5d": {
    walk: "5 to 6 hour trek to Kheerganga, then back down the next day",
    suits: ["You want Manali's sights and a real trek in one trip.", "You like camping: two of the four nights are in camps."],
    skip: ["You want a hotel every night.", "You don't want to trek: Day 4 is 5 to 6 hours on foot."],
  },
  "manali-kasol-tosh-4n5d": {
    walk: "No trek",
    suits: ["You want Manali and the Parvati Valley without a trek.", "You'd like a night in Tosh village."],
    skip: ["You came to trek: the Manali, Kasol & Kheerganga trip has one.", "You don't like camps: the Kasol night is in one."],
  },
  "manali-sissu-kasol-3n4d": {
    walk: "No trek; a 3 km riverside walk to Chalal",
    suits: ["You want Manali, Solang and Sissu plus a night in Kasol.", "You want easy days on foot: the longest walk is 3 km by the river."],
    skip: ["You want to trek: there isn't one on this route.", "You want a longer stay in Kasol: you get one night."],
  },
  "mcleodganj-bir-jibhi-4n5d": {
    walk: "Treks at Jalori Pass and to Choie Waterfall",
    suits: ["You like variety: McLeodganj's cafes, a camp night in Bir and Jalori Pass.", "You'd like to paraglide at Bir Billing, at your own cost."],
    skip: ["You want to stay put: there are three bases in four nights.", "You want to board in Chandigarh: this one leaves from Delhi."],
  },
  "mcleodganj-triund-bir": {
    walk: "Trek to Triund (9,350 ft), then back down the next day",
    suits: ["You want one trek and one camp night, not a whole trekking holiday.", "You want time at Bir Billing; paragliding is at your own cost."],
    skip: ["You feel the cold: nights on Triund are cold.", "You need rest after a trek: you walk down and drive to Bir the same day."],
  },
  meghalaya: {
    walk: "Root Bridge trek: about 6,600 steps in total",
    suits: ["You want waterfalls, caves and living root bridges.", "You can fly in: the trip starts and ends at Guwahati Airport."],
    skip: ["Your knees don't like stairs: it's about 3,300 steps each way to the Root Bridge.", "You want to travel with the group from Delhi: you reach Guwahati yourself."],
  },
  "meghalaya-kaziranga": {
    walk: "Root Bridge trek: about 6,600 steps in total",
    suits: ["You want the Meghalaya circuit and a night at Kaziranga.", "You have a full week."],
    skip: ["Your knees don't like stairs: it's about 3,300 steps each way to the Root Bridge.", "You want several days of wildlife: there's one night at Kaziranga."],
  },
  "shimla-chitkul-kalpa": {
    walk: "One short day hike by the Baspa River",
    suits: ["You want mountain villages more than cafes and markets.", "You're happy in homestays: all three nights are in one."],
    skip: ["You'd rather stay in hotels.", "Long drives tire you: it's an overnight journey via Shimla."],
  },
  "winter-spiti": {
    walk: "No trek; long days on mountain roads",
    suits: ["You want to see Spiti in winter: Tabo, Kaza, Key Monastery and Hikkim.", "You're fine with simple stays and long drives."],
    skip: ["You can't handle deep cold: it drops well below zero.", "You can't take a surprise: if snow shuts the road to big vehicles, a 4x4 is at your cost."],
  },

  // Ladakh
  "leh-to-leh-turtuk-5n6d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want Nubra, Turtuk and Pangong in under a week.", "Some of you want to ride and some want a seat in the car."],
    skip: [LEH_EARLY, HEALTH],
  },
  "leh-to-leh-turtuk-6n7d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want an easier pace: there's a day in Leh before the high passes.", "You want Nubra, Turtuk and Pangong, by bike or by car."],
    skip: [LEH_EARLY, HEALTH],
  },
  "leh-to-leh-umling-la-7n8d": {
    walk: "No trek; about 800 km by bike or car at high altitude",
    suits: ["You want Hanle, Umling La and Tso Moriri, not only Nubra and Pangong.", "You like long days on the road."],
    skip: ["An 8 to 9 hour drive is too much: Pangong to Hanle takes that long.", HEALTH],
  },
  "manali-leh-manali-9n10d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want to travel the Leh-Manali highway both ways.", "You want to start from Delhi: the Volvo to Manali and back is included."],
    skip: ["You have less than ten days.", "You want Srinagar on the route: the Manali, Leh & Srinagar trip ends there."],
  },
  "manali-leh-srinagar-turtuk-9n10d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want to cross Ladakh and not come back the way you went.", "You want a choice: our bike, your own bike or a seat in the car."],
    skip: ["You need the trip to end in Delhi: it ends in Srinagar.", "You have a health condition: talk to your doctor and tell us first."],
  },
  "manali-leh-srinagar-umling-la-12n13d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You have two weeks and want Umling La and Tso Moriri on the way to Srinagar.", "You're fine with camps and homestays between hotels."],
    skip: ["You need the trip to end in Delhi: it ends in Srinagar.", "You want rest days: you're on the road almost every day."],
  },
  "manali-zanskar-leh-umling-la-11n12d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want Zanskar and Umling La as well as Nubra and Pangong.", "You're fine with camps and homestays between hotels."],
    skip: ["You want to see Turtuk: other Ladakh trips go there, this one doesn't.", "You want a short first trip to Ladakh: a Leh to Leh route takes half the time."],
  },
  "srinagar-leh-manali-turtuk-10n11d": {
    walk: "No trek; by bike or car at high altitude",
    suits: ["You want to start in Srinagar and reach Leh by road.", "You want to finish closer to home: it ends in Delhi or Chandigarh."],
    skip: ["You want to leave Delhi with the group: you reach Srinagar yourself.", "You want rest days: you're on the road almost every day."],
  },

  // International
  "thailand-full-moon": {
    walk: "No trek; city, beach and island days",
    suits: ["You want the Full Moon Party on its actual night.", "You want a party trip with a group and a trip captain."],
    skip: ["You want a quiet beach holiday.", "You want one price for everything: flights, GST and TCS are extra."],
  },
  "sri-lanka-group-trip": {
    walk: "One hill walk, up Little Adam's Peak",
    suits: ["You want beaches, surfing and hill country in one week.", "You want a group trip with a trip captain and transfers sorted."],
    skip: ["You want to stay in one place: you change hotels three times in six nights.", "You want one price for everything: flights, GST and TCS are extra."],
  },
  "bali-gili-group-trip": {
    walk: "No trek; easy sightseeing by road and boat",
    suits: ["You want Ubud, an island night and Nusa Penida in one trip.", "You want a group trip with a trip captain and transfers sorted."],
    skip: ["You get seasick easily: there are fast boats on Day 4, Day 5 and Day 6.", "You want one price for everything: flights, visa, GST and TCS are extra."],
  },
  "vietnam-group-trip": {
    walk: "No trek; full sightseeing days on foot",
    suits: ["You want Hanoi, Ha Long Bay, Da Nang and Phu Quoc in one trip.", "You want the flights between cities booked for you."],
    skip: ["You want a slow holiday: you change cities twice and most days are full.", "You want one price for everything: flights from India, e-visa, GST and TCS are extra."],
  },
  "dubai-group-trip": {
    walk: "No trek; city sightseeing by road",
    suits: ["You want Dubai and Abu Dhabi in a long weekend, Thursday to Monday.", "You want one hotel for the whole trip."],
    skip: ["You want a beach holiday: this is a city, desert and theme park trip.", "You want one price for everything: flights, visa, GST and TCS are extra."],
  },

  // Treks
  "bali-pass-trek": {
    walk: "Difficult: snow, river crossings and roped sections",
    suits: ["You've trekked before and want a hard pass crossing.", "You're comfortable on snow: the ropes and ice axe are provided."],
    skip: ["This would be your first trek.", "You're not used to walking day after day: the trek runs from Day 2 to Day 7."],
  },
  "chopta-tungnath": {
    walk: "Two trek days: Tungnath and Chandrashila (12,110 ft), then Deoria Tal",
    suits: ["You want a 12,000 ft peak in one long weekend.", "You want to visit Tungnath temple on foot."],
    skip: ["You don't want to walk two days in a row.", "You need a hotel: you stay at a campsite or homestay."],
  },
  "dayara-bugyal-trek": {
    walk: "Three trek days of 3 to 8 hours, up to 12,100 ft",
    suits: ["You want meadows and wide mountain views on a short trek.", "You can reach Dehradun a day early."],
    skip: ["An 8-hour day is too long: Day 3 takes that.", "You need pickup from Delhi: it starts in Dehradun."],
  },
  "hampta-pass-trek": {
    walk: "Easy to moderate at first; moderate to difficult on the pass day",
    suits: ["You want a pass crossing that starts gently.", "You like a change of scenery: pine forest at the start, dry Spiti-side valley at the end."],
    skip: ["A 10-hour day is too much: the pass crossing takes that.", "You need pickup from Delhi: on the Manali package you reach Manali yourself."],
  },
  "kareri-lake-trek": {
    walk: "About 13 km up to the lake, then back down the next day",
    suits: ["You want a lakeside camp on a weekend from Delhi.", "You're happy with simple stays."],
    skip: ["You want comfort: it's a basic homestay, then a tent.", "You haven't walked much lately: Day 2 is about 13 km."],
  },
  "kasol-kheerganga-trek": {
    walk: "About 12 km up to Kheerganga, easy to moderate, then back down",
    suits: ["You want an overnight trek on a weekend from Delhi.", "You want Kasol's cafes the day before the climb."],
    skip: ["A night in a tent isn't for you.", "You'd rather stay in a village: the Kasol Tosh trip has no trek."],
  },
  "kedarkantha-trek": {
    walk: "Easy to moderate; short days, then a steep 6 to 7 hour summit day",
    suits: ["It's your first Himalayan trek: the route is beginner-friendly.", "You want snow on the trail: that's December to April."],
    skip: ["You hate early starts: summit day begins around 3-4 AM.", "You need pickup from Delhi: it starts in Dehradun."],
    months: "Snow from December to April",
  },
  "kuari-pass-trek": {
    walk: "6 to 8 km a day; the pass day takes 7 to 8 hours",
    suits: ["You want views of Nanda Devi and Trishul.", "You're ready to walk four days in a row."],
    skip: ["Steep, rocky ground worries you: the climb to the pass has both.", "You can't reach Rishikesh a day early."],
  },
  "madhyamaheshwar-trek": {
    walk: "16 km on Day 2, including a steep 10 km climb",
    suits: ["You want to walk to Madhyamaheshwar, the second Kedar.", "You're fit enough for two long days back to back."],
    skip: ["You want a private room: near the temple, rooms have 5-6 beds.", "Long climbs aren't for you: the steep part takes 7 to 8 hours."],
  },
  "mcleodganj-triund-trek": {
    walk: "9 km, easy to moderate, up to 9,350 ft",
    suits: ["You want a short trek and a night in camp.", "You also want time for McLeodganj's cafes and temple."],
    skip: ["You'd rather not sleep in a tent.", "You want Bir too: McLeodganj, Triund & Bir adds it."],
  },
  munsiyari: {
    walk: "5 km trek up to Khaliya Top, then back down the next day",
    suits: ["You want Panchachuli views and a night near the top.", "You want to see Kumaon: Kasar Devi, Birthi Waterfall and Munsiyari."],
    skip: ["Long drives tire you: it's overnight to Almora, then on to Munsiyari by road.", "You want a hotel every night: one is in forest huts or tents."],
  },
  "rupin-pass-trek": {
    walk: "Easy to moderate overall; the pass day takes about 11 hours",
    suits: ["You want a full week on foot, from Dhaula to Sangla.", "You're used to walking several days in a row."],
    skip: ["An 11-hour day is too much: the pass crossing takes that.", "You need to end where you started: it finishes in Sangla."],
  },
  "sar-pass-trek": {
    walk: "Steep in parts, with snow on the route",
    suits: ["You want to walk on snow between April and June.", "You can make your own way to Kasol."],
    skip: ["Steep snow worries you: the climb to the pass is both.", "You need phone signal: Grahan is the last village with it."],
  },
  "valley-of-flowers-trek": {
    walk: "4 to 9 km on each trek day; Hemkund Sahib is the hard climb",
    suits: ["You want to see the valley in bloom.", "You want to climb to Hemkund Sahib, at 4,329 m."],
    skip: ["You don't like rain: the flowers come with the monsoon.", "You want a short trip: the first day alone is about 11 hours of driving."],
  },
  "yulla-kanda-kalpa-trek": {
    walk: "24 km round trip, easy to moderate, up to 12,780 ft",
    suits: ["You want the trek and then a night in Kalpa.", "You like a slow start: Day 1 is kept light to acclimatise."],
    skip: ["You only have a weekend: the Yulla Kanda Trek is a night shorter.", "You'd rather not camp: one night is in a tent."],
  },
  "yulla-kanda-trek": {
    walk: "24 km round trip, easy to moderate, up to 12,780 ft",
    suits: ["You want to reach the Krishna temple at Yulla Kanda on a weekend from Delhi.", "You're fine with a rest day first, then two days of walking."],
    skip: ["You can't walk for 4 to 6 hours at a stretch.", "You want to see Kalpa: the longer Yulla Kanda & Kalpa Trek stops there."],
  },
};
