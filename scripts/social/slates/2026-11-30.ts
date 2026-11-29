/**
 * Mon 30 Nov 2026: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF in gold against all of Portugal's gold, a NEW video:
 * Strategy's coins stacked in $1 bills and ridden up past the Space Station,
 * and one bitcoin in silver against an airline's checked-bag limit. First
 * video of the week. Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-11-30';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// BlackRock's ETF coins in gold against Portugal's official gold: 382.66
// tonnes, 14th in the world (World Gold Council, Q1 2026).
const PT_T = 382.7;
const ibit = presetBtc('blackrock-ibit')!;
const ibitT = (ibit * P[close].xau_per_btc * OZ) / 1e6;
const ptLine = ibitT >= PT_T
	? `One fund, with more gold than Portugal.`
	: `That’s ${f0((ibitT / PT_T) * 100)}% of Portugal’s gold, in one fund.`;

// Strategy's coins in $1 bills, ridden up against the Space Station's orbit
// (~408 km, as the ride shows it). Quoted at the video's own close (28 Nov),
// so the text and the clip agree.
const VID = '2026-11-28';
const ISS_KM = 408;
const strategy = presetBtc('strategy')!;
const stKm = (strategy * P[VID].btc_usd * BILL_THICKNESS_MM) / 1e6;

// One coin in silver against the usual top limit for one checked bag: 32 kg
// (IATA baggage-handling guidance).
const BAG_KG = 32;
const coinKg = (P[close].xag_per_btc * OZ) / 1000;

const SLATE: Item[] = [
	{ id: 'ibit-gold-vs-portugal', at: '2026-11-30T13:30:00Z', media: () => jpg(get('gold_p-blackrock-ibit'), 'ibit-gold'),
		text: `Portugal holds 382.7 tonnes of gold, the 14th-biggest national hoard on Earth.\n\nBlackRock’s bitcoin ETF holds ${f0(ibit)} coins. Swapped for gold at ${closeWord}’s close: ${f0(ibitT)} tonnes.\n\n${ptLine} Which would you rather hold, the fund or the vault?`,
		reply: `Portugal’s official gold: 382.66 tonnes (World Gold Council). Gold $${f0(P[close].xau_usd)} an ounce. Weigh any holder in gold:\n` + L('preset=blackrock-ibit&commodity=gold') },
	{ id: 'strategy-ride', at: '2026-11-30T17:00:00Z', media: () => 'scripts/social/media/ride-strategy.mp4',
		text: `Strategy holds ${f0(strategy)} bitcoin, more than any other company.\n\nWe changed them into $1 bills at ${weekday(VID)}’s close, stacked them in one column and rode to the top.\n\nThe Space Station orbits about 408 km up. How many times higher does Strategy’s stack go? Guess, then watch.`,
		reply: `${f0(Math.round(stKm / 10) * 10)} km (${f0(Math.round(stKm / 1.609344 / 10) * 10)} miles): about ${f0(stKm / ISS_KM)} times the Space Station’s height. Every note true to scale, 0.11 mm thick. Ride it yourself:\n` + L('preset=strategy&commodity=cash&ride=play') },
	{ id: 'one-coin-silver-suitcase', at: '2026-11-30T21:30:00Z', media: () => jpg(get('silver_b-1'), 'one-coin-silver'),
		text: `One bitcoin, swapped for silver at ${closeWord}’s close: ${coinKg.toFixed(1)} kg of metal.\n\nMost airlines won’t take a checked bag over 32 kg. You’d need ${['one', 'two', 'three'][Math.ceil(coinKg / BAG_KG) - 1] ?? Math.ceil(coinKg / BAG_KG)} ${coinKg > BAG_KG ? 'suitcases' : 'suitcase'} to fly one coin’s worth of silver home.\n\nOne coin fits on a phone. Which would you rather carry?`,
		reply: `${f0(P[close].xag_per_btc)} troy oz at $${P[close].xag_usd.toFixed(2)} an ounce. 32 kg is the usual top limit for one checked bag (IATA guidance). Weigh any amount in silver:\n` + L('btc=1&commodity=silver') },
];

await run(SLATE, OUT, `Mon 30 Nov · close ${close} ($${f0(px)}), previous ${prev}`);
