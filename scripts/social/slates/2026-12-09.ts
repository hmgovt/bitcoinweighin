/**
 * Wed 9 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * One bitcoin spent on Manhattan land (guess first: the card shows it), a NEW
 * video of Satoshi's coins weighed in gold, silver and plutonium-238 (rendered
 * at Monday 7 Dec's close), and the US government's seized coins in Brent
 * against the Strategic Petroleum Reserve. Video day three of three for the
 * week of 7–13 Dec. Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-09';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// One coin on Manhattan land (2014 value, as the site prices it), now and at
// the record close of 6 Oct 2025 (our dataset).
const PEAK = '2025-10-06';
const SQFT = 0.09290304;
const oneSqft = landM2(1, px) / SQFT;
const peakSqft = landM2(1, P[PEAK].btc_usd) / SQFT;

// The video: Satoshi's coins in three metals, rendered at this close; its
// text is pinned to the same day so it matches the screen.
const VID = '2026-12-07';
const satoshi = presetBtc('satoshi')!;
const satGoldT = (satoshi * P[VID].xau_per_btc * OZ) / 1e6;
const satSilverT = (satoshi * P[VID].xag_per_btc * OZ) / 1e6;

// The US government's coins in Brent against the Strategic Petroleum Reserve:
// 273.5 million barrels in the week to 20 Nov 2026, its lowest since 1982
// (EIA weekly data, as reported by Dow Jones), and falling since.
const SPR_BBL = 273.5e6;
const govt = presetBtc('us-govt')!;
const govtBbl = govt * P[close].brent_per_btc;

const SLATE: Item[] = [
	{ id: 'one-coin-manhattan-guess', at: '2026-12-09T13:30:00Z', media: () => jpg(get('manhattan_b-1'), 'one-coin-manhattan'),
		text: `One bitcoin, spent on Manhattan land at ${closeWord}’s close.\n\nHow many square feet do you get?\n\nGuess, then look at the picture.`,
		reply: `${oneSqft.toPrecision(3)} sq ft at the Battery. At bitcoin’s record close in October 2025: about ${f0(peakSqft)}. Land at its 2014 value (Barr, Smith & Kulkarni), illustrative. Try any amount:\n` + L('btc=1&commodity=manhattan') },
	{ id: 'satoshi-metals-video', at: '2026-12-09T17:00:00Z', media: () => 'scripts/social/media/metals-satoshi.mp4',
		text: `Satoshi’s ${f0(satoshi)} bitcoin have never moved. We weighed them three ways at ${weekday(VID)}’s close.\n\nIn gold: ${f0(satGoldT)} tonnes. In silver: ${f0(Math.round(satSilverT / 100) * 100)} tonnes.\n\nThen plutonium-238, the rarest of the three. Guess the weight before the last cube lands.`,
		reply: 'Daily closes, our dataset. Plutonium-238 has no open market, so its price is illustrative (DOE and NASA estimates). Weigh Satoshi’s coins in any metal:\n' + L('preset=satoshi&commodity=gold') },
	{ id: 'govt-oil-spr', at: '2026-12-09T21:30:00Z', media: () => jpg(get('oil_p-us-govt'), 'govt-oil'),
		text: `America keeps two strategic reserves: oil and bitcoin.\n\nThe oil one is down to about 274 million barrels, lowest since 1982.\n\nThe government’s ${f0(govt)} bitcoin, in Brent at ${closeWord}’s close: ${f0(govtBbl / 1e6)} million barrels. ${govtBbl >= SPR_BBL / 2 ? 'More than half the oil reserve.' : `${f0((govtBbl / SPR_BBL) * 100)}% of the oil reserve.`} Which would you fill?`,
		reply: `Strategic Petroleum Reserve: 273.5 million barrels in the week to 20 Nov (EIA weekly data). Brent $${P[close].brent_usd.toFixed(2)} a barrel, bitcoin $${f0(px)}. Weigh any holder in oil:\n` + L('preset=us-govt&commodity=oil') },
];

await run(SLATE, OUT, `Wed 9 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
