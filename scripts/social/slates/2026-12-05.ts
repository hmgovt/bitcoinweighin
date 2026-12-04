/**
 * Sat 5 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * After Thursday's fall: one bitcoin in gold at its peak (17 Dec 2024) against
 * now, the US government's coins in silver counted in years of American silver
 * mining, and El Salvador's coins in $1 bills against the top of the
 * stratosphere. No video: this week already has three (Mon, Tue, Wed). Live
 * figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-12-05';
const { P, close, prev } = await loadPrices();
const { get, jpg, pair } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// One coin in gold: the record, 40.04 oz on 17 Dec 2024 (our dataset), against now.
const PEAK = '2024-12-17';
const peakOz = P[PEAK].xau_per_btc;
const nowOz = P[close].xau_per_btc;
// The last earlier close at or below today's dollar price, if over a year ago.
const lowSince = Object.keys(P).filter((d) => d < close && P[d].btc_usd <= px).at(-1);
const monthYear = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const lowLine = lowSince && lowSince < '2025-12-01'
	? `In dollars, its lowest close since ${monthYear(lowSince)}. Gold sits near $${f0(Math.round(P[close].xau_usd / 10) * 10)}.`
	: `Gold sits near $${f0(Math.round(P[close].xau_usd / 10) * 10)} an ounce.`;

// The US government's coins in silver against US silver mine production:
// about 1,100 tonnes in 2025 (USGS Mineral Commodity Summaries 2026).
const US_AG_T = 1100;
const govt = presetBtc('us-govt')!;
const govtAgT = (govt * P[close].xag_per_btc * OZ) / 1e6;

// El Salvador's coins in $1 bills against the top of the stratosphere, about
// 50 km up (NOAA). Monday's close for the before.
const STRAT_KM = 50;
const MON = '2026-11-30';
const sv = presetBtc('el-salvador')!;
const svKm = (sv * px * BILL_THICKNESS_MM) / 1e6;
const svMonKm = (sv * P[MON].btc_usd * BILL_THICKNESS_MM) / 1e6;
const svLine = svKm >= STRAT_KM
	? `Still past the top of the stratosphere, about 50 km up. Just.`
	: `The stratosphere ends about 50 km up. On Monday the stack cleared it (${svMonKm.toFixed(1)} km). Now it falls ${(STRAT_KM - svKm).toFixed(1)} km short.`;

const SLATE: Item[] = [
	{ id: 'one-coin-gold-peak-vs-now', at: '2026-12-05T13:30:00Z', media: () => pair(`gold_b-1_${PEAK}`, 'gold_b-1', 'gold-peak-now'),
		text: `On 17 December 2024, one bitcoin bought ${peakOz.toFixed(1)} ounces of gold. A record.\n\nAt ${closeWord}’s close: ${nowOz.toFixed(1)} ounces. Same coin, ${f0((1 - nowOz / peakOz) * 100)}% less gold.\n\n${lowLine}\n\nGold bugs, take your lap. Bitcoiners, what’s your answer?`,
		reply: `Daily closes, our dataset: bitcoin $${f0(px)}, gold $${f0(P[close].xau_usd)} an ounce. Top: then. Bottom: now. Weigh one coin on any day since 2013:\n` + L('btc=1&commodity=gold') },
	{ id: 'govt-silver-us-mining-years', at: '2026-12-05T17:00:00Z', media: () => jpg(get('silver_p-us-govt'), 'govt-silver'),
		text: `American mines dug up about 1,100 tonnes of silver last year.\n\nThe US government holds ${f0(govt)} bitcoin, mostly seized in criminal cases. Swapped for silver at ${closeWord}’s close: ${f0(Math.round(govtAgT / 100) * 100)} tonnes.\n\nThat’s ${f0(govtAgT / US_AG_T)} years of every US silver mine’s output. Mine it, or seize it?`,
		reply: `US silver mine production: about 1,100 tonnes in 2025 (USGS). Silver $${P[close].xag_usd.toFixed(2)} an ounce. Weigh any holder in silver:\n` + L('preset=us-govt&commodity=silver') },
	{ id: 'el-salvador-cash-stratosphere', at: '2026-12-05T21:30:00Z', media: () => jpg(get('cash_p-el-salvador'), 'sv-cash'),
		text: `El Salvador holds ${f0(sv)} bitcoin. In $1 bills at ${closeWord}’s close, stacked in one column: ${svKm.toFixed(1)} km tall.\n\n${svLine}\n\nWill it get back up there?`,
		reply: `Each note 0.11 mm thick. Top of the stratosphere: about 50 km (NOAA). Bitcoin $${f0(px)} ${closeWord}, $${f0(P[MON].btc_usd)} Monday. Stack it yourself:\n` + L('preset=el-salvador&commodity=cash') },
];

await run(SLATE, OUT, `Sat 5 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
