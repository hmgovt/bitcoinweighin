/**
 * Wed 30 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The 10,000 pizza coins in Brent against Olympic swimming pools, every
 * bitcoin there will ever be in gold, silver and plutonium-238 (VIDEO, a new
 * metals clip, the second of this week's three) against all the gold ever
 * mined, and BlackRock's bitcoin ETF in $1 bills against New York to Los
 * Angeles. Live figures, except the video post, which is pinned to the close
 * the clip was rendered at. See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-30';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The pizza coins in Brent against an Olympic pool: 50 × 25 × 2 m, 2,500 m³
// at World Aquatics' minimum depth. One barrel is 158.987 litres.
const pizza = presetBtc('pizza-day')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const pzBbl = pizza * row.brent_per_btc;
const pools = (pzBbl * 0.158987294928) / 2500;

// The video: all 21 million in metals at the close the clip shows, against
// all the gold ever mined, about 224,200 tonnes at the end of September 2026
// (World Gold Council, above-ground stocks).
const VID = '2026-12-28';
const ALL = 21e6;
const WORLD_GOLD_T = 224200;
const massWords = (g: number) => (g < 1000 ? `${sig3(g)} g` : g < 1e6 ? `${sig3(g / 1000)} kg` : `${sig3(g / 1e6)} tonnes`);
const goldT = (ALL * P[VID].xau_per_btc * OZ) / 1e6;
const gold = massWords(goldT * 1e6);
const silver = massWords(ALL * P[VID].xag_per_btc * OZ);
const pk = card('pu238', ALL, 'market-cap', VID);
if (pk.unit.trim() !== 't') throw new Error(`pu238 card unit ${pk.unit}`);
const pu = `${pk.big} tonnes`;
const goldPct = ((goldT / WORLD_GOLD_T) * 100).toFixed(1);

// IBIT's coins in $1 bills (0.10922 mm each) against New York to Los
// Angeles, about 3,940 km in a straight line.
const NYLA = 3940;
const ibit = presetBtc('blackrock-ibit')!;
const ibKm = (ibit * px * 0.10922) / 1e6;
const ic = card('cash', ibit, 'blackrock-ibit');
const cardKm = ic.subs[0].match(/([\d,.]+) km/)?.[1];
if (!cardKm || Math.abs(Number(cardKm.replace(/,/g, '')) - ibKm) > 5) throw new Error(`cash card says ${ic.subs[0]}, text ${ibKm} km`);
const nylaPrice = (NYLA * 1e6) / (ibit * 0.10922);
const nylaLine = ibKm >= NYLA
	? `Further than New York to Los Angeles, about ${f0(NYLA)} km as the crow flies. Tipped over at Times Square, it lands past the Pacific coast.`
	: `Not quite New York to Los Angeles, about ${f0(NYLA)} km as the crow flies. It gets there at $${f0(nylaPrice)} a coin.`;

const SLATE: Item[] = [
	{ id: 'pizza-oil-pools', at: '2026-12-30T13:30:00Z', media: () => jpg(get('oil_p-pizza-day'), 'pizza-oil'),
		text: `In 2010 Laszlo Hanyecz paid 10,000 bitcoin for two pizzas.\n\nSwapped for Brent at ${closeWord}’s close, those coins buy ${sig3(pzBbl / 1e6)} million barrels of crude.\n\nEnough to fill ${f0(pools)} Olympic swimming pools. Still worth the pizza?`,
		reply: `Olympic pool: 50 × 25 × 2 m, 2,500 m³ (World Aquatics minimum depth). Brent $${row.brent_usd.toFixed(2)} a barrel. Bitcoin $${f0(px)}. Weigh the pizza coins:\n` + L('preset=pizza-day&commodity=oil') },
	{ id: 'all-btc-metals-video', at: '2026-12-30T17:00:00Z', media: () => 'scripts/social/media/metals-market-cap.mp4',
		text: `Every bitcoin there will ever be, all 21 million, at ${weekday(VID)}’s close: ${gold} of gold, ${silver} of silver, or ${pu} of plutonium-238.\n\nThat much gold is ${goldPct}% of all the gold humans have ever mined.\n\nMore than you’d guess, or less?`,
		reply: `All gold ever mined: about 224,200 tonnes (World Gold Council, Sept 2026). Gold $${f0(P[VID].xau_usd)}, silver $${P[VID].xag_usd.toFixed(2)} an ounce on 28 Dec. Plutonium price illustrative. Weigh it:\n` + L('preset=market-cap&commodity=gold') },
	{ id: 'ibit-cash-ny-la', at: '2026-12-30T21:30:00Z', media: () => jpg(get('cash_p-blackrock-ibit'), 'ibit-cash'),
		text: `BlackRock’s bitcoin ETF holds ${f0(ibit)} coins.\n\nPaid out in $1 bills at ${closeWord}’s close and stacked in one column: ${f0(ibKm)} km tall.\n\n${nylaLine}`,
		reply: `One $1 bill: 0.109 mm thick. New York to Los Angeles: about ${f0(NYLA)} km in a straight line. IBIT holdings from 11 Nov. Bitcoin $${f0(px)}. Stack any amount:\n` + L('preset=blackrock-ibit&commodity=cash') },
];

await run(SLATE, OUT, `Wed 30 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
