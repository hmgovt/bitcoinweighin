/**
 * Tue 1 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Every bitcoin there will ever be in gold against all of America's gold, a
 * NEW video: El Salvador's national bitcoin spent on Manhattan land, and the
 * 10,000 pizza coins in silver against a fully loaded jumbo jet. Second video
 * of the week (Mon, Tue). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { landM2, DEVELOPABLE_M2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-01';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// All 21M in gold against the United States' official gold: 8,133.5 tonnes,
// the world's biggest (World Gold Council; IMF).
const US_T = 8133.5;
const ALL = 21_000_000;
const allT = (ALL * P[close].xau_per_btc * OZ) / 1e6;

// El Salvador's coins on Manhattan land. Quoted at the video's own close
// (29 Nov), so the text and the clip agree. A US football field, end zones
// included, is 360 × 160 ft (NFL rules): 57,600 sq ft, 5,351 m².
const VID = '2026-11-29';
const FIELD_M2 = 57600 * 0.09290304;
const sv = presetBtc('el-salvador')!;
const svM2 = landM2(sv, P[VID].btc_usd);

// The pizza coins in silver against a Boeing 747-8 at maximum take-off weight:
// 987,000 lb, 447.7 tonnes (Boeing).
const JUMBO_T = 447.7;
const pizza = presetBtc('pizza-day')!;
const pizzaT = (pizza * P[close].xag_per_btc * OZ) / 1e6;
const jumbo = pizzaT / JUMBO_T;
const jumboLine = jumbo >= 1.05
	? `More than a fully loaded Boeing 747 at take-off, ${f0(JUMBO_T)} tonnes.`
	: jumbo >= 0.95
		? `About as much as a fully loaded Boeing 747 at take-off, ${f0(JUMBO_T)} tonnes.`
		: `That’s ${f0(jumbo * 100)}% of the weight of a fully loaded Boeing 747 at take-off, ${f0(JUMBO_T)} tonnes.`;

const SLATE: Item[] = [
	{ id: 'all-btc-gold-vs-usa', at: '2026-12-01T13:30:00Z', media: () => jpg(get('gold_p-market-cap'), 'all-btc-gold'),
		text: `The United States holds 8,133 tonnes of gold, more than any country on Earth.\n\nEvery bitcoin there will ever be, all 21 million, swapped for gold at ${closeWord}’s close: ${f0(Math.round(allT / 10) * 10)} tonnes.\n\nThat’s ${(allT / US_T).toFixed(1)} times America’s gold. Which would you rather back a currency with?`,
		reply: `US official gold: 8,133.5 tonnes (World Gold Council, IMF). Gold $${f0(P[close].xau_usd)} an ounce. Weigh any stack in gold:\n` + L('preset=market-cap&commodity=gold') },
	{ id: 'el-salvador-manhattan-video', at: '2026-12-01T17:00:00Z', media: () => 'scripts/social/media/manhattan-el-salvador.mp4',
		text: `El Salvador, the first country to make bitcoin legal tender, holds ${f0(sv)} coins.\n\nWe spent the lot on Manhattan land at ${weekday(VID)}’s close, starting at the Battery.\n\nA whole country’s bitcoin buys about ${(svM2 / FIELD_M2).toFixed(1)} American football fields of it. A lot, or not much?`,
		reply: `${(svM2 / 4046.8564).toFixed(1)} acres, ${((svM2 / DEVELOPABLE_M2) * 100).toFixed(2)}% of the island. Field with end zones: 360 × 160 ft. Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Fill the island:\n` + L('preset=el-salvador&commodity=manhattan') },
	{ id: 'pizza-silver-jumbo', at: '2026-12-01T21:30:00Z', media: () => jpg(get('silver_p-pizza-day'), 'pizza-silver'),
		text: `In 2010, 10,000 bitcoin bought two pizzas.\n\nSwapped for silver at ${closeWord}’s close, the same coins weigh ${f0(pizzaT)} tonnes.\n\n${jumboLine} Two pizzas, or a jumbo jet’s weight in silver?`,
		reply: `${(pizza * P[close].xag_per_btc / 1e6).toFixed(1)} million troy oz at $${P[close].xag_usd.toFixed(2)} an ounce. Boeing 747-8 maximum take-off weight: 987,000 lb (Boeing). Weigh any stack in silver:\n` + L('preset=pizza-day&commodity=silver') },
];

await run(SLATE, OUT, `Tue 1 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
