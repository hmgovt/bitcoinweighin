/**
 * Fri 18 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF in $1 bills against the Moon's width, Satoshi's
 * coins in silver against a year of world mine supply, and the US
 * government's coins in Brent crude against its own Strategic Petroleum
 * Reserve. Video quota for 14–20 Dec already met (Mon, Wed, Thu). Live
 * figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-18';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// IBIT's coins in $1 bills (0.10922 mm each) against the Moon's diameter,
// 3,474.8 km (NASA).
const MOON_KM = 3474.8;
const ibit = presetBtc('blackrock-ibit')!;
const ibKm = (ibit * px * 0.10922) / 1e6;
const ic = card('cash', ibit, 'blackrock-ibit');
if (!ic.subs[0].includes(`${f0(ibKm)} km`)) throw new Error(`cash card says ${ic.subs[0]}, text ${f0(ibKm)} km`);
const moon = ibKm >= MOON_KM
	? 'That’s taller than the Moon is wide.'
	: `That’s ${f0((ibKm / MOON_KM) * 100)}% of the way across the Moon.`;

// Satoshi's coins in silver against world silver mine supply: 846.6 million
// oz in 2025 (Silver Institute, World Silver Survey 2026) = 26,332 tonnes.
const MINE_T = (846.6e6 * 31.1035) / 1e6;
const sat = presetBtc('satoshi')!;
const sc = card('silver', sat, 'satoshi');
if (sc.unit.trim() !== 't') throw new Error(`silver card unit ${sc.unit}`);
const satT = Number(sc.big.replace(/,/g, ''));

// The US government's coins in Brent against the Strategic Petroleum Reserve:
// 267.1 million barrels on 4 Dec 2026 (DOE). Oil from the dataset, not the
// card model.
const SPR_BBL = 267.1e6;
const gov = presetBtc('us-govt')!;
const brent = P[close] as unknown as { brent_usd: number; brent_per_btc: number; forward_filled?: string };
if (!brent.brent_per_btc) throw new Error('no Brent at the close');
const govBbl = gov * brent.brent_per_btc;

const SLATE: Item[] = [
	{ id: 'ibit-cash-moon-width', at: '2026-12-18T13:30:00Z', media: () => jpg(get('cash_p-blackrock-ibit'), 'ibit-cash'),
		text: `BlackRock’s bitcoin ETF held ${f0(ibit)} coins at our last count.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked: ${f0(ibKm)} km tall.\n\n${moon} Would you rather hold the fund or the stack?`,
		reply: `The Moon is 3,475 km across (NASA). One $1 bill: 0.109 mm thick. IBIT holdings from 11 Nov. Bitcoin $${f0(px)}. Stack any fund:\n` + L('preset=blackrock-ibit&commodity=cash') },
	{ id: 'satoshi-silver-mine-years', at: '2026-12-18T17:00:00Z', media: () => jpg(get('silver_p-satoshi'), 'satoshi-silver'),
		text: `Satoshi’s coins, ${f0(sat)} by one count, have sat still for more than 15 years.\n\nSwapped for silver at ${closeWord}’s close: ${sc.big} tonnes.\n\nEvery silver mine on Earth together dug up about ${f0(Math.round(MINE_T / 100) * 100)} tonnes in 2025. That stash is ${(satT / MINE_T).toFixed(1)} years of the world’s output. Surprised?`,
		reply: `World mine supply: 846.6 million oz in 2025 (Silver Institute, World Silver Survey 2026). Coin count: Lerner’s Patoshi research. Silver $${P[close].xag_usd.toFixed(2)} an ounce. Weigh it:\n` + L('preset=satoshi&commodity=silver') },
	{ id: 'govt-oil-spr', at: '2026-12-18T21:30:00Z', media: () => jpg(get('oil_p-us-govt'), 'govt-oil'),
		text: `Washington keeps two strategic reserves now: one of oil, one of bitcoin.\n\nIts ${f0(gov)} bitcoin (our last count), sold at ${closeWord}’s close: ${f0(govBbl / 1e6)} million barrels of Brent crude.\n\nThe oil reserve is down to about 267 million barrels. The coins match ${f0((govBbl / SPR_BBL) * 100)}% of it. Which would you keep?`,
		reply: `Strategic Petroleum Reserve: 267.1 million barrels on 4 Dec (DOE). Coin count: Arkham, 11 Nov. Brent $${brent.brent_usd.toFixed(2)} a barrel. Weigh any holder in oil:\n` + L('preset=us-govt&commodity=oil') },
];

await run(SLATE, OUT, `Fri 18 Dec · close ${close} ($${f0(px)}), previous ${prev}${brent.forward_filled?.includes('brent') ? ' · Brent forward-filled' : ''}`);
