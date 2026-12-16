/**
 * Wed 16 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF in silver against BlackRock's own silver ETF, a NEW
 * video: SpaceX's bitcoin spent on Manhattan land (rendered at Monday 14
 * Dec's close), and Satoshi's coins in $1 bills against London to New York.
 * Video day two for the week of 14–20 Dec (Mon, Wed). Live figures. See
 * lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-16';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// IBIT's coins in silver against the iShares Silver Trust (SLV), also run by
// BlackRock: 15,440 tonnes in trust on 10 Dec 2026 (iShares).
const SLV_T = 15440;
const ibit = presetBtc('blackrock-ibit')!;
const ic = card('silver', ibit, 'blackrock-ibit');
if (ic.unit.trim() !== 't') throw new Error(`silver card unit ${ic.unit}`);
const ibitT = Number(ic.big.replace(/,/g, ''));

// The video: SpaceX's coins on Manhattan land, rendered at the 14 Dec close;
// its text is pinned to that day so it matches the screen. The Battery, the
// park at the island's southern tip, is 25 acres (NYC Parks).
const VID = '2026-12-14';
const ACRE = 4046.8564;
const spacex = presetBtc('spacex')!;
const sxAcres = landM2(spacex, P[VID].btc_usd) / ACRE;

// Satoshi's coins in $1 bills (0.10922 mm each) against London to New York,
// about 5,570 km between the two city centres (great circle).
const LON_NYC_KM = 5570;
const sat = presetBtc('satoshi')!;
const satKm = (sat * px * 0.10922) / 1e6;
const sc = card('cash', sat, 'satoshi');
if (!sc.subs[0].includes(`${f0(satKm)} km`)) throw new Error(`cash card says ${sc.subs[0]}, text ${f0(satKm)} km`);
const flight = satKm >= LON_NYC_KM
	? `Lay it flat and it reaches from London to New York, with ${f0(satKm - LON_NYC_KM)} km to spare.`
	: `Lay it flat and it runs ${f0((satKm / LON_NYC_KM) * 100)}% of the way from London to New York.`;

const SLATE: Item[] = [
	{ id: 'ibit-silver-vs-slv', at: '2026-12-16T13:30:00Z', media: () => jpg(get('silver_p-blackrock-ibit'), 'ibit-silver'),
		text: `BlackRock runs a silver fund too. The iShares Silver Trust holds about ${f0(SLV_T)} tonnes of real metal.\n\nBlackRock’s bitcoin fund holds ${f0(ibit)} coins. Swapped for silver at ${closeWord}’s close: ${ic.big} tonnes.\n\nThat’s ${(ibitT / SLV_T).toFixed(1)} silver trusts. Which fund would you rather own?`,
		reply: `iShares Silver Trust: 15,440 t in trust on 10 Dec (iShares). IBIT holdings from 11 Nov. Silver $${P[close].xag_usd.toFixed(2)} an ounce. Weigh any holder in silver:\n` + L('preset=blackrock-ibit&commodity=silver') },
	{ id: 'spacex-manhattan-video', at: '2026-12-16T17:00:00Z', media: () => 'scripts/social/media/manhattan-spacex.mp4',
		text: `SpaceX holds about ${f0(spacex)} bitcoin, by on-chain tracking.\n\nWe spent them on Manhattan land at ${weekday(VID)}’s close, starting at the Battery: ${sxAcres.toFixed(1)} acres.\n\nThe Battery park alone is 25 acres. A rocket company’s bitcoin buys about ${f0((sxAcres / 25) * 100)}% of one park. More, or less than you guessed?`,
		reply: `The Battery: 25 acres (NYC Parks). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Coin count: address tracking. Fill the island:\n` + L('preset=spacex&commodity=manhattan') },
	{ id: 'satoshi-cash-london-ny', at: '2026-12-16T21:30:00Z', media: () => jpg(get('cash_p-satoshi'), 'satoshi-cash'),
		text: `Satoshi’s ${f0(sat)} bitcoin have never moved.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked: ${f0(satKm)} km tall.\n\n${flight} Would you take the flight or the stack?`,
		reply: `A $1 bill is 0.109 mm thick. London to New York: about 5,570 km between city centres. Coin count: Sergio Demian Lerner’s Patoshi research. Bitcoin $${f0(px)}. Stack it:\n` + L('preset=satoshi&commodity=cash') },
];

await run(SLATE, OUT, `Wed 16 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
