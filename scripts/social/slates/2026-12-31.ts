/**
 * Thu 31 Dec 2026 (New Year's Eve): three posts, written to
 * scripts/social/WRITING.md. Strategy's coins in gold against the Times
 * Square ball, every bitcoin there will ever be on Manhattan land, and
 * Satoshi's coins in silver against a year of the world's silver demand.
 * No video today: this week has two (Tue, Wed); the third comes Fri or Sat.
 * Live figures. See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-31';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Strategy's coins in gold against the Times Square ball, the Constellation
// Ball: 12,350 lb, 12.5 ft across (One Times Square, via ABC and CBS).
const BALL_KG = 12350 * 0.45359237;
const strat = presetBtc('strategy')!;
const sg = card('gold', strat, 'strategy');
if (sg.unit.trim() !== 't') throw new Error(`gold card unit ${sg.unit}`);
const stGoldKg = (strat * P[close].xau_per_btc * OZ) / 1000;
const balls = stGoldKg / BALL_KG;
const btcPerBall = (BALL_KG * 1000) / OZ / P[close].xau_per_btc;

// All 21 million on Manhattan land: the share of the island and the street.
const ALL = 21e6;
const mc = card('manhattan', ALL, 'market-cap');
if (mc.unit.trim() !== '%') throw new Error(`manhattan card unit ${mc.unit}`);
const share = Number(mc.big);
if (share >= 100) throw new Error('all 21M now buy the whole island: rewrite');
const mcStreet = mc.subs[0].match(/→ (.+)\.$/)?.[1];
if (!mcStreet) throw new Error(`manhattan card sub ${mc.subs[0]}`);
const wholePrice = px * (100 / share);

// Satoshi's coins in silver against the world's silver demand in 2025,
// about 1.13 billion ounces (Silver Institute, World Silver Survey 2026).
const DEMAND_BOZ = 1.13;
const sat = presetBtc('satoshi')!;
const ss = card('silver', sat, 'satoshi');
const satOz = sat * P[close].xag_per_btc;
const satRatio = satOz / (DEMAND_BOZ * 1e9);
const demandLine = satRatio >= 1.05
	? `More than the whole world bought in all of 2025.`
	: satRatio >= 0.95
		? `About as much as the whole world bought in all of 2025.`
		: `${Math.round(satRatio * 100)}% of everything the world bought in all of 2025.`;

const SLATE: Item[] = [
	{ id: 'strategy-gold-times-square-ball', at: '2026-12-31T13:30:00Z', media: () => jpg(get('gold_p-strategy'), 'strategy-gold'),
		text: `Tonight a 12,350 lb ball drops in Times Square.\n\nStrategy’s ${f0(strat)} bitcoin, swapped for gold at ${closeWord}’s close: ${sg.big} tonnes.\n\nEnough to cast ${f0(balls)} Times Square balls in solid gold. Each one costs about ${f0(btcPerBall)} bitcoin.`,
		reply: `Times Square ball: 12,350 lb, 12.5 ft across (One Times Square). Gold $${f0(P[close].xau_usd)} an ounce. Bitcoin $${f0(px)}. Strategy holdings from 11 Nov. Weigh any stack in gold:\n` + L('preset=strategy&commodity=gold') },
	{ id: 'all-btc-manhattan-share', at: '2026-12-31T17:00:00Z', media: () => jpg(get('manhattan_p-market-cap'), 'all-manhattan'),
		text: `Every bitcoin there will ever be, all 21 million, spent on Manhattan land at ${closeWord}’s close.\n\nIt doesn’t buy the island. It buys ${mc.big}%: from the Battery up to ${mcStreet}.\n\nThe whole island needs bitcoin at about $${f0(Math.round(wholePrice / 1000) * 1000)}. Underpriced coin, or overpriced island?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), illustrative: buildings not included. Bitcoin $${f0(px)}. Fill the island with any stack:\n` + L('preset=market-cap&commodity=manhattan') },
	{ id: 'satoshi-silver-world-demand', at: '2026-12-31T21:30:00Z', media: () => jpg(get('silver_p-satoshi'), 'satoshi-silver'),
		text: `Satoshi’s ${f0(sat)} untouched bitcoin, swapped for silver at ${closeWord}’s close: ${ss.big} tonnes. That’s ${sig3(satOz / 1e9)} billion ounces.\n\n${demandLine} Every coin, bar, ring, phone and solar panel.\n\nOne person’s coins. Or one group’s. Still nobody knows.`,
		reply: `World silver demand in 2025: about ${DEMAND_BOZ} billion ounces (Silver Institute, World Silver Survey 2026). Silver $${P[close].xag_usd.toFixed(2)} an ounce. Bitcoin $${f0(px)}. Weigh any stack:\n` + L('preset=satoshi&commodity=silver') },
];

await run(SLATE, OUT, `Thu 31 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
