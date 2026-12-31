/**
 * Fri 1 Jan 2027 (New Year's Day): three posts, written to
 * scripts/social/WRITING.md. Every bitcoin there will ever be in $1 bills
 * against the equator, what one bitcoin buys of Manhattan (VIDEO, a new
 * Manhattan clip for 1 BTC, the third of the week of 28 Dec – 3 Jan), and
 * the US government's coins in gold against the US gold reserve. Live
 * figures, except the video post, pinned to the close the clip shows.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, sig3, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2027-01-01';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// All 21 million in $1 bills (0.10922 mm each) against the equator,
// 40,075 km (NASA).
const ALL = 21e6;
const EQ_KM = 40075;
const allKm = (ALL * px * 0.10922) / 1e6;
const wraps = allKm / EQ_KM;

// The video: one bitcoin on Manhattan land at the close the clip shows.
const VID = '2026-12-30';
const oneM2 = landM2(1, P[VID].btc_usd);
const oneSqFt = oneM2 / 0.09290304;
const side = Math.sqrt(oneSqFt); // feet
const sideWords = `${Math.floor(side)} ft ${Math.round((side % 1) * 12)} in`;
const vc = card('manhattan', 1, '1btc', VID);
if (vc.big !== oneSqFt.toFixed(2) || vc.unit.trim() !== 'sq ft') throw new Error(`card says ${vc.big}${vc.unit}, text ${oneSqFt}`);

// The US government's coins in gold against the US gold reserve,
// 261,498,926 troy ounces (US Treasury, Status Report of U.S. Government
// Gold Reserve).
const RESERVE_OZ = 261498926;
const gov = presetBtc('us-govt')!;
const govOz = gov * P[close].xau_per_btc;
const govT = (govOz * OZ) / 1e6;
const reserveT = (RESERVE_OZ * OZ) / 1e6;
const govPct = (govOz / RESERVE_OZ) * 100;

const SLATE: Item[] = [
	{ id: 'all-btc-cash-equator', at: '2027-01-01T13:30:00Z', media: () => jpg(get('cash_p-market-cap'), 'all-cash'),
		text: `Every bitcoin there will ever be, all 21 million, paid out in $1 bills at ${closeWord}’s close.\n\nStacked in one column, the paper stands ${f0(allKm)} km tall.\n\nLaid along the equator, it goes round ${wraps.toFixed(1)} times. Happy New Year.`,
		reply: `Equator: 40,075 km (NASA). One $1 bill: 0.109 mm thick. Bitcoin $${f0(px)}. Stack any amount:\n` + L('preset=market-cap&commodity=cash') },
	{ id: 'one-btc-manhattan-video', at: '2027-01-01T17:00:00Z', media: () => 'scripts/social/media/manhattan-1btc.mp4',
		text: `Bitcoin gets called “cyber Manhattan”. So how much of the real island does one coin buy?\n\nAt ${weekday(VID)}’s close: ${vc.big} sq ft of land at the Battery. A square ${sideWords} on a side.\n\nRoom to stand. Not to lie down.`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), spread evenly, illustrative. Bitcoin $${f0(P[VID].btc_usd)} on 30 Dec. How far up the island does your stack get?\n` + L('btc=1&commodity=manhattan') },
	{ id: 'govt-gold-reserve', at: '2027-01-01T21:30:00Z', media: () => jpg(get('gold_p-us-govt'), 'govt-gold'),
		text: `The US holds about ${f0(reserveT)} tonnes of gold, the most of any country.\n\nThe ${f0(gov)} bitcoin the US government holds, swapped for gold at ${closeWord}’s close: ${f0(govT)} tonnes.\n\nThat’s ${govPct.toFixed(1)}% of the gold reserve. Too little, too much, or none at all?`,
		reply: `US gold reserve: 261.5 million troy ounces (US Treasury). Gold $${f0(P[close].xau_usd)} an ounce. Bitcoin $${f0(px)}. Coin count: Arkham, 11 Nov. Weigh it:\n` + L('preset=us-govt&commodity=gold') },
];

await run(SLATE, OUT, `Fri 1 Jan · close ${close} ($${f0(px)}), previous ${prev}`);
