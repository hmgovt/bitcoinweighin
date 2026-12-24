/**
 * Fri 25 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Satoshi's coins in gold against the UK's official gold, Strategy's coins
 * in $1 bills against the Space Station's orbit, and BlackRock's bitcoin ETF
 * in Brent against a fleet of supertankers. No video: the week of 21–27 Dec
 * already has three (Mon, Tue, Thu). Live figures. See lib.ts for how to
 * run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { VLCC_BARRELS } from '../../../src/lib/oil.ts';

const OUT = 'output/slates/2026-12-25';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// Satoshi's coins in gold against the UK's official gold: 310.3 t
// (World Gold Council, unchanged for years).
const UK_T = 310.3;
const sat = presetBtc('satoshi')!;
const satT = (sat * P[close].xau_per_btc * OZ) / 1e6;
const gc = card('gold', sat, 'satoshi');
if (gc.unit.trim() !== 't' || Math.abs(Number(gc.big.replace(/,/g, '')) - satT) > 1) throw new Error(`gold card ${gc.big}${gc.unit}, text ${satT}`);
const ukLine = satT >= UK_T
	? `That’s ${(satT / UK_T).toFixed(1)} times Britain’s official gold, in coins nobody has moved since 2010.`
	: `That’s ${f0((satT / UK_T) * 100)}% of Britain’s official gold, in coins nobody has moved since 2010.`;

// Strategy's coins in $1 bills (0.10922 mm each) against the International
// Space Station, which orbits about 400 km up (NASA).
const ISS_KM = 400;
const strat = presetBtc('strategy')!;
const stKm = (strat * px * 0.10922) / 1e6;
const sc = card('cash', strat, 'strategy');
const cardKm = sc.subs[0].match(/([\d,.]+) km/)?.[1];
if (!cardKm || Math.abs(Number(cardKm.replace(/,/g, '')) - stKm) > 1) throw new Error(`cash card says ${sc.subs[0]}, text ${stKm} km`);

// BlackRock's ETF in Brent against supertankers: a VLCC carries about
// 2 million barrels.
const ibit = presetBtc('blackrock-ibit')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const ibBbl = ibit * row.brent_per_btc;
const tankers = ibBbl / VLCC_BARRELS;

const SLATE: Item[] = [
	{ id: 'satoshi-gold-uk', at: '2026-12-25T13:30:00Z', media: () => jpg(get('gold_p-satoshi'), 'satoshi-gold'),
		text: `The United Kingdom holds about ${f0(UK_T)} tonnes of official gold.\n\nSatoshi’s ${f0(sat)} bitcoin, swapped for gold at ${closeWord}’s close: ${f0(satT)} tonnes.\n\n${ukLine} Whose vault would you rather have?`,
		reply: `UK official gold: 310.3 t (World Gold Council). Gold $${f0(P[close].xau_usd)} an ounce. Coin count: Lerner’s Patoshi research. Weigh any stack in gold:\n` + L('preset=satoshi&commodity=gold') },
	{ id: 'strategy-cash-iss', at: '2026-12-25T17:00:00Z', media: () => jpg(get('cash_p-strategy'), 'strategy-cash'),
		text: `The Space Station circles about 400 km above your head.\n\nStrategy’s ${f0(strat)} bitcoin, paid out in $1 bills at ${closeWord}’s close and stacked in one column: ${f0(stKm)} km tall.\n\nAbout ${f0(stKm / ISS_KM)} times higher than the Space Station flies. How long would the climb take?`,
		reply: `ISS orbit: about 400 km (NASA). One $1 bill: 0.109 mm. Bitcoin $${f0(px)}. Strategy holdings from 11 Nov. Stack any amount:\n` + L('preset=strategy&commodity=cash') },
	{ id: 'ibit-oil-supertankers', at: '2026-12-25T21:30:00Z', media: () => jpg(get('oil_p-blackrock-ibit'), 'ibit-oil'),
		text: `A supertanker carries about 2 million barrels of crude.\n\nBlackRock’s bitcoin ETF, ${f0(ibit)} coins at our last count, swapped for Brent at ${closeWord}’s close: ${f0(ibBbl / 1e6)} million barrels.\n\nA fleet of ${f0(tankers)} supertankers, from one fund. The coins or the fleet?`,
		reply: `A VLCC supertanker holds about 2 million barrels. Brent $${row.brent_usd.toFixed(2)} a barrel. IBIT holdings from 11 Nov. Weigh any stack in oil:\n` + L('preset=blackrock-ibit&commodity=oil') },
];

await run(SLATE, OUT, `Fri 25 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
