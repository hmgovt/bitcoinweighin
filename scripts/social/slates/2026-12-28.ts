/**
 * Mon 28 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Every bitcoin in Brent against days of the world's oil, BlackRock's
 * bitcoin ETF on Manhattan land against the World Trade Center site, and
 * SpaceX's coins in $1 bills against the 100 km line where space begins.
 * No video today: the week of 28 Dec – 3 Jan starts its three on Tuesday
 * (a new El Salvador metals clip). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';
import { WORLD_BARRELS_PER_DAY } from '../../../src/lib/oil.ts';

const OUT = 'output/slates/2026-12-28';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// All 21 million bitcoin in Brent against the world's oil use, about
// 104 million barrels a day (src/lib/oil.ts, IEA).
const ALL = 21e6;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const allBbl = ALL * row.brent_per_btc;
const worldDays = allBbl / WORLD_BARRELS_PER_DAY;

// IBIT's coins on Manhattan land against the World Trade Center site,
// 16 acres (Port Authority of NY & NJ).
const ACRE = 4046.8564;
const WTC_ACRES = 16;
const ibit = presetBtc('blackrock-ibit')!;
const im = card('manhattan', ibit, 'blackrock-ibit');
if (im.unit.trim() !== '%') throw new Error(`manhattan card unit ${im.unit}`);
const ibAcres = landM2(ibit, px) / ACRE;
const street = im.subs[0].match(/→ (.+)\.$/)?.[1];
if (!street) throw new Error(`manhattan card sub ${im.subs[0]}`);

// SpaceX's coins in $1 bills (0.10922 mm each) against the Kármán line,
// 100 km, the usual boundary of space (FAI).
const sx = presetBtc('spacex')!;
const sxKm = (sx * px * 0.10922) / 1e6;
const spacePrice = (100 * 1e6) / (sx * 0.10922);
const sc = card('cash', sx, 'spacex');
const cardKm = sc.subs[0].match(/([\d,.]+) km/)?.[1];
if (!cardKm || Math.abs(Number(cardKm) - sxKm) > 1) throw new Error(`cash card says ${sc.subs[0]}, text ${sxKm} km`);
const spaceLine = sxKm >= 100
	? `${sxKm.toFixed(1)} km. Just past the 100 km line where space begins. No rocket needed, while bitcoin stays above $${f0(spacePrice)}.`
	: `${sxKm.toFixed(1)} km. Just short of the 100 km line where space begins. It gets there at $${f0(spacePrice)} a coin.`;

const SLATE: Item[] = [
	{ id: 'all-btc-oil-world-days', at: '2026-12-28T13:30:00Z', media: () => jpg(get('oil_p-market-cap'), 'all-oil'),
		text: `The world burns about 104 million barrels of oil every day.\n\nEvery bitcoin there will ever be, all 21 million, swapped for Brent at ${closeWord}’s close: ${(allBbl / 1e9).toFixed(1)} billion barrels.\n\nThat runs the whole planet for ${f0(worldDays)} days. More, or less than you thought?`,
		reply: `World oil use: about 104 million barrels a day (IEA). Brent $${row.brent_usd.toFixed(2)} a barrel. Bitcoin $${f0(px)}. Weigh any stack in oil:\n` + L('preset=market-cap&commodity=oil') },
	{ id: 'ibit-manhattan-wtc', at: '2026-12-28T17:00:00Z', media: () => jpg(get('manhattan_p-blackrock-ibit'), 'ibit-manhattan'),
		text: `The World Trade Center site covers 16 acres of lower Manhattan.\n\nBlackRock’s bitcoin ETF, ${f0(ibit)} coins, spent on Manhattan land at ${closeWord}’s close: ${f0(ibAcres)} acres, from the Battery up to ${street}.\n\nRoom for ${f0(ibAcres / WTC_ACRES)} WTC sites. One fund. Big, or small?`,
		reply: `WTC site: 16 acres (Port Authority of NY & NJ). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. IBIT holdings from 11 Nov. Fill the island:\n` + L('preset=blackrock-ibit&commodity=manhattan') },
	{ id: 'spacex-cash-karman', at: '2026-12-28T21:30:00Z', media: () => jpg(get('cash_p-spacex'), 'spacex-cash'),
		text: `SpaceX holds ${f0(sx)} bitcoin.\n\nPaid out in $1 bills at ${closeWord}’s close and stacked in one column, it stands ${spaceLine}\n\nWill it stay up?`,
		reply: `Space begins at the 100 km Kármán line (FAI). One $1 bill: 0.109 mm thick. Bitcoin $${f0(px)}. Stack any amount:\n` + L('preset=spacex&commodity=cash') },
];

await run(SLATE, OUT, `Mon 28 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
