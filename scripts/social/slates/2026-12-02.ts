/**
 * Wed 2 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The US government's seized bitcoin in $1 bills against a year of America's
 * banknote printing, a NEW video: SpaceX's coins weighed in gold, silver and
 * plutonium-238, and BlackRock's bitcoin ETF in oil counted in days of
 * America's oil use. Third video of the week (Mon, Tue, Wed). Live figures.
 * See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-02';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The US government's coins in $1 bills against everything the Bureau of
// Engraving and Printing produced in 2025: 4.776 billion notes, all
// denominations (BEP FY 2026 budget justification).
const BEP_BN = 4.776;
const govt = presetBtc('us-govt')!;
const govtBn = (govt * px) / 1e9;

// SpaceX's coins in gold and silver. Quoted at the video's own close (30 Nov),
// so the text and the clip agree.
const VID = '2026-11-30';
const spacex = presetBtc('spacex')!;
const sxGoldT = (spacex * P[VID].xau_per_btc * OZ) / 1e6;
const sxSilverT = (spacex * P[VID].xag_per_btc * OZ) / 1e6;

// BlackRock's ETF coins in Brent against US petroleum use: about 20.6 million
// barrels a day in 2025 (EIA).
const US_BPD = 20.6e6;
const ibit = presetBtc('blackrock-ibit')!;
const ibitBbl = ibit * P[close].brent_per_btc;

const SLATE: Item[] = [
	{ id: 'govt-cash-print-years', at: '2026-12-02T13:30:00Z', media: () => jpg(get('cash_p-us-govt'), 'govt-cash'),
		text: `The US government holds ${f0(govt)} bitcoin, most of it seized in criminal cases.\n\nCashed out in $1 bills at ${closeWord}’s close: ${govtBn.toFixed(1)} billion notes.\n\nAmerica printed ${BEP_BN.toFixed(1)} billion banknotes of every kind in all of 2025. That’s ${(govtBn / BEP_BN).toFixed(1)} years of the whole money printer, in one seized stash. Who needs the printer?`,
		reply: `2025 US banknote production: 4.776 billion notes, all denominations (Bureau of Engraving and Printing). Bitcoin $${f0(px)} (daily close, our dataset). Stack any holder:\n` + L('preset=us-govt&commodity=cash') },
	{ id: 'spacex-metals-video', at: '2026-12-02T17:00:00Z', media: () => 'scripts/social/media/metals-spacex.mp4',
		text: `SpaceX holds ${f0(spacex)} bitcoin. We weighed them three ways at ${weekday(VID)}’s close.\n\nIn gold: ${sxGoldT.toFixed(1)} tonnes. In silver: ${f0(Math.round(sxSilverT / 10) * 10)} tonnes.\n\nThe third is plutonium-238, the fuel inside NASA’s deep-space probes, Voyager included. How much would a rocket company’s bitcoin buy?`,
		reply: 'Daily closes, our dataset. Plutonium-238 has no open market, so its price is illustrative (DOE and NASA estimates). Weigh any holder, in any metal:\n' + L('preset=spacex&commodity=gold') },
	{ id: 'ibit-oil-us-days', at: '2026-12-02T21:30:00Z', media: () => jpg(get('oil_p-blackrock-ibit'), 'ibit-oil'),
		text: `America uses about 20.6 million barrels of oil a day, more than any other country.\n\nBlackRock’s bitcoin ETF holds ${f0(ibit)} coins. Swapped for Brent crude at ${closeWord}’s close: ${f0(ibitBbl / 1e6)} million barrels.\n\nEnough to run the whole country for ${f0(ibitBbl / US_BPD)} days. One fund. Big, or not that big?`,
		reply: `US petroleum consumption: about 20.6 million barrels a day in 2025 (EIA). Brent $${P[close].brent_usd.toFixed(2)} a barrel. Weigh any holder in oil:\n` + L('preset=blackrock-ibit&commodity=oil') },
];

await run(SLATE, OUT, `Wed 2 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
