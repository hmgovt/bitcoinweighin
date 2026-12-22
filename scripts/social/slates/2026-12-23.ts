/**
 * Wed 23 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF in gold against Saudi Arabia's official gold, El
 * Salvador's coins on Manhattan land against one Midtown block, and
 * Satoshi's coins in Brent against Britain's oil use. No video today: the
 * week of 21–27 Dec has Mon and Tue, and Thu gets the third. Live figures.
 * See lib.ts for how to run it.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { LAND_YARDSTICKS, landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-23';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// IBIT's coins in gold against Saudi Arabia's official gold: 323.1 t,
// unchanged for years (World Gold Council, via Trading Economics).
const SAUDI_T = 323.1;
const ibit = presetBtc('blackrock-ibit')!;
const ibT = (ibit * P[close].xau_per_btc * OZ) / 1e6;
const gc = card('gold', ibit, 'blackrock-ibit');
if (gc.unit.trim() !== 't' || Math.abs(Number(gc.big) - ibT) > 1) throw new Error(`gold card ${gc.big}${gc.unit}, text ${ibT}`);
const share = ibT / SAUDI_T;
const saudiLine = share >= 1
	? `That’s more than the whole kingdom’s official gold.`
	: `That’s ${f0(share * 100)}% of the whole kingdom’s official gold.`;

// El Salvador's coins on Manhattan land against one Midtown block, 200 × 800 ft.
const ACRE = 4046.8564;
const BLOCK_M2 = LAND_YARDSTICKS.find((y) => y.label === 'a Midtown block')!.m2;
const sv = presetBtc('el-salvador')!;
const svM2 = landM2(sv, px);
const sm = card('manhattan', sv, 'el-salvador');
if (Math.abs(Number(sm.big) - svM2 / ACRE) > 0.01) throw new Error(`manhattan card ${sm.big}, text ${svM2 / ACRE}`);
const blockShare = svM2 / BLOCK_M2;
if (blockShare >= 1) throw new Error('El Salvador now buys a whole block; rewrite');

// Satoshi's coins in Brent against the UK's oil use: about 1.3 million
// barrels a day in 2024 (Energy Institute data, via CEIC).
const UK_BBL_DAY = 1.325e6;
const sat = presetBtc('satoshi')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const satBbl = sat * row.brent_per_btc;
const ukDays = satBbl / UK_BBL_DAY;
const ukSpan = ukDays >= 365 ? `${(ukDays / 365 * 12).toFixed(0)} months` : `${f0(ukDays)} days`;

const SLATE: Item[] = [
	{ id: 'ibit-gold-saudi', at: '2026-12-23T13:30:00Z', media: () => jpg(get('gold_p-blackrock-ibit'), 'ibit-gold'),
		text: `Saudi Arabia’s central bank holds about ${f0(SAUDI_T)} tonnes of gold.\n\nBlackRock’s bitcoin ETF, ${f0(ibit)} coins at our last count, swapped for gold at ${closeWord}’s close: ${gc.big} tonnes.\n\n${saudiLine} One fund against one kingdom. Which would you rather hold?`,
		reply: `Saudi Arabia: 323.1 t of official gold (World Gold Council). IBIT holdings from 11 Nov. Gold $${f0(P[close].xau_usd)} an ounce. Weigh any holder in gold:\n` + L('preset=blackrock-ibit&commodity=gold') },
	{ id: 'el-salvador-manhattan-block', at: '2026-12-23T17:00:00Z', media: () => jpg(get('manhattan_p-el-salvador'), 'el-salvador-manhattan'),
		text: `El Salvador started buying bitcoin for its treasury in 2021.\n\nIts ${f0(sv)} coins, at our last count, spent on Manhattan land at ${closeWord}’s close: ${sm.big} acres.\n\nA single Midtown block is about 3.7 acres. A country’s bitcoin buys ${f0(blockShare * 100)}% of one. Surprised?`,
		reply: `A Midtown block: 200 by 800 ft between avenues. Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Coin count from 11 Nov. Fill the island:\n` + L('preset=el-salvador&commodity=manhattan') },
	{ id: 'satoshi-oil-uk', at: '2026-12-23T21:30:00Z', media: () => jpg(get('oil_p-satoshi'), 'satoshi-oil'),
		text: `Britain burns about 1.3 million barrels of oil a day.\n\nSatoshi’s ${f0(sat)} bitcoin, untouched since 2010, swapped for Brent at ${closeWord}’s close: ${f0(satBbl / 1e6)} million barrels.\n\nEnough to run the whole UK for about ${ukSpan}. Keep the coins or fill the tanks?`,
		reply: `UK oil use: about 1.3 million barrels a day in 2024 (Energy Institute data via CEIC). Brent $${row.brent_usd.toFixed(2)} a barrel. Coin count: Lerner’s Patoshi research. Weigh it:\n` + L('preset=satoshi&commodity=oil') },
];

await run(SLATE, OUT, `Wed 23 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
