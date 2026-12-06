/**
 * Mon 7 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The US government's seized coins in gold against Fort Knox, a NEW video of
 * Satoshi's coins spent on Manhattan land (rendered at Saturday 5 Dec's close),
 * and BlackRock's ETF coins in $1 bills against the space station's orbit.
 * Video day one of three for the week of 7–13 Dec. Live figures. See lib.ts
 * for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { landM2, frontierStreet, DEVELOPABLE_M2 } from '../../../src/lib/manhattan.ts';
import { BILL_THICKNESS_MM } from '../../../src/lib/billStack.ts';

const OUT = 'output/slates/2026-12-07';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The US government's coins in gold against Fort Knox: 147,341,858 troy oz
// (US Mint), the figure the site's cards use.
const KNOX_OZ = 147_341_858;
const govt = presetBtc('us-govt')!;
const govtOz = govt * P[close].xau_per_btc;
const knoxPct = (govtOz / KNOX_OZ) * 100;

// The video: Satoshi's coins on Manhattan land, rendered at this close; its
// text is pinned to the same day so it matches the screen. Record close for the before.
const VID = '2026-12-05';
const PEAK = '2025-10-06';
const satoshi = presetBtc('satoshi')!;
const satM2 = landM2(satoshi, P[VID].btc_usd);
const peakM2 = landM2(satoshi, P[PEAK].btc_usd);

// BlackRock's ETF coins in $1 bills against the space station's orbit, about
// 408 km up (NASA; the Moon ride's first stage on the site).
const ISS_KM = 408;
const ibit = presetBtc('blackrock-ibit')!;
const ibitKm = (ibit * px * BILL_THICKNESS_MM) / 1e6;

const SLATE: Item[] = [
	{ id: 'govt-gold-fort-knox', at: '2026-12-07T13:30:00Z', media: () => jpg(get('gold_p-us-govt'), 'govt-gold'),
		text: `Fort Knox holds about 147 million ounces of gold.\n\nThe US government also holds ${f0(govt)} bitcoin, mostly seized in criminal cases. Swapped for gold at ${closeWord}’s close: ${(govtOz / 1e6).toFixed(1)} million ounces.\n\nThat’s ${knoxPct.toFixed(2)}% of Fort Knox. Which pile would you rather guard?`,
		reply: `Fort Knox: 147,341,858 troy oz (US Mint). Gold $${f0(P[close].xau_usd)} an ounce, bitcoin $${f0(px)}. Weigh any holder in gold:\n` + L('preset=us-govt&commodity=gold') },
	{ id: 'satoshi-manhattan-video', at: '2026-12-07T17:00:00Z', media: () => 'scripts/social/media/manhattan-satoshi.mp4',
		text: `Satoshi’s ${f0(satoshi)} bitcoin, spent on Manhattan land at ${weekday(VID)}’s close, lot by lot from the Battery.\n\nThey run out at ${frontierStreet(satM2) ?? 'the Battery'}.\n\nAt bitcoin’s record close in October 2025, the same coins reached ${frontierStreet(peakM2) ?? 'the Battery'}. Watch where they stop now.`,
		reply: `${f0(satM2 / 4046.8564)} acres, ${((satM2 / DEVELOPABLE_M2) * 100).toFixed(1)}% of the island (${f0(peakM2 / 4046.8564)} acres at the record). Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Fill it yourself:\n` + L('preset=satoshi&commodity=manhattan') },
	{ id: 'ibit-cash-iss', at: '2026-12-07T21:30:00Z', media: () => jpg(get('cash_p-blackrock-ibit'), 'ibit-cash'),
		text: `BlackRock’s bitcoin ETF holds ${f0(ibit)} coins.\n\nSwap them for $1 bills at ${closeWord}’s close and stack them in one column. The International Space Station orbits about 408 km up.\n\nHow many times higher does the stack reach?\n\nGuess, then check the reply.`,
		reply: `${f0(ibitKm)} km of bills: ${(ibitKm / ISS_KM).toFixed(1)} times the station’s orbit (NASA). Each note 0.11 mm thick, bitcoin $${f0(px)}. Ride the stack up:\n` + L('preset=blackrock-ibit&commodity=cash') },
];

await run(SLATE, OUT, `Mon 7 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
