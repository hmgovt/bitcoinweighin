/**
 * Fri 4 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The 10,000 pizza coins in 400-ounce gold bars, Satoshi's coins in $1 bills
 * weighed against the Titanic, and the US government's seized coins spent on
 * Manhattan land from the Battery north. No video: this week already has three
 * (Mon, Tue, Wed). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2, frontierStreet } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-04';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The pizza coins in gold, counted in London Good Delivery bars: about 400
// troy oz each (LBMA).
const BAR_OZ = 400;
const pizza = presetBtc('pizza-day')!;
const pizzaOz = pizza * P[close].xau_per_btc;

// Satoshi's coins in $1 bills by weight: a note weighs about 1 gram (Bureau of
// Engraving and Printing). Titanic's displacement: 52,310 long tons, 53,150
// tonnes (British Wreck Commissioner's report).
const TITANIC_T = 52_310 * 1.0160469;
const satoshi = presetBtc('satoshi')!;
const satT = (satoshi * px) / 1e6;

// The US government's coins on Manhattan land (2014 value, as the site prices it).
const govt = presetBtc('us-govt')!;
const govtM2 = landM2(govt, px);
const govtStreet = frontierStreet(govtM2);

const SLATE: Item[] = [
	{ id: 'pizza-gold-bars', at: '2026-12-04T13:30:00Z', media: () => jpg(get('gold_p-pizza-day'), 'pizza-gold'),
		text: `In 2010, someone paid 10,000 bitcoin for two pizzas.\n\nSwapped for gold at ${closeWord}’s close, those coins buy ${f0(Math.round(pizzaOz / 100) * 100)} ounces.\n\nIn the 400-ounce bars central banks keep in their vaults: ${f0(pizzaOz / BAR_OZ)} bars. Two pizzas, or ${f0(pizzaOz / BAR_OZ)} gold bars?`,
		reply: `A London Good Delivery bar holds about 400 troy oz (LBMA). Gold $${f0(P[close].xau_usd)} an ounce. Weigh the pizza coins in anything:\n` + L('preset=pizza-day&commodity=gold') },
	{ id: 'satoshi-cash-titanic', at: '2026-12-04T17:00:00Z', media: () => jpg(get('cash_p-satoshi'), 'satoshi-cash'),
		text: `Satoshi’s ${f0(satoshi)} bitcoin have never moved.\n\nIn $1 bills at ${closeWord}’s close: ${(satoshi * px / 1e9).toFixed(1)} billion notes, about a gram each.\n\nThe Titanic weighed about 53,000 tonnes. Which is heavier: the ship, or Satoshi’s cash? Guess, then check the reply.`,
		reply: `${satT >= TITANIC_T ? `The money: ${f0(Math.round(satT / 100) * 100)} tonnes, heavier by ${f0(Math.round((satT - TITANIC_T) / 100) * 100)} tonnes` : `The ship, by ${f0(Math.round((TITANIC_T - satT) / 100) * 100)} tonnes`}. Titanic’s displacement: 52,310 long tons (Wreck Commissioner). A $1 note weighs about 1 g (BEP). Stack it:\n` + L('preset=satoshi&commodity=cash') },
	{ id: 'govt-manhattan-wall-street', at: '2026-12-04T21:30:00Z', media: () => jpg(get('manhattan_p-us-govt'), 'govt-manhattan'),
		text: `The US government holds ${f0(govt)} bitcoin, about $${f0(govt * px / 1e9)} billion, mostly seized in criminal cases.\n\nWe spent the lot on Manhattan land at ${closeWord}’s close, lot by lot from the Battery north.\n\nIt runs out at ${govtStreet ?? 'the Battery'}. Is that a lot of money, or a very expensive island?`,
		reply: `${f0(govtM2 / 4046.8564)} acres, as far as ${govtStreet ?? 'the Battery'}. Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Fill the island with any holder:\n` + L('preset=us-govt&commodity=manhattan') },
];

await run(SLATE, OUT, `Fri 4 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
