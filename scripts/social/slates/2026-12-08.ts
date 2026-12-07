/**
 * Tue 8 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * Every bitcoin there will ever be in Brent against America's proved oil
 * reserves, a NEW video of BlackRock's ETF coins weighed in gold, silver and
 * plutonium-238 (rendered at Sunday 6 Dec's close), and Strategy's coins in $1
 * bills weighed against the Eiffel Tower. Video day two of three for the week
 * of 7–13 Dec. Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-08';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// All 21M in Brent against US crude oil and lease condensate proved reserves:
// 45,951 million barrels at year-end 2024 (EIA, the latest annual report).
const US_RES_BBL = 45_951e6;
const ALL = presetBtc('market-cap')!;
const allBbl = ALL * P[close].brent_per_btc;

// The video: BlackRock's ETF coins in three metals, rendered at this close;
// its text is pinned to the same day so it matches the screen.
const VID = '2026-12-06';
const ibit = presetBtc('blackrock-ibit')!;
const ibitGoldT = (ibit * P[VID].xau_per_btc * OZ) / 1e6;
const ibitSilverT = (ibit * P[VID].xag_per_btc * OZ) / 1e6;

// Strategy's coins in $1 bills by weight: about 1 gram a note (Bureau of
// Engraving and Printing). Eiffel Tower: 10,100 tonnes in all (SETE, the
// tower's operator).
const EIFFEL_T = 10_100;
const strategy = presetBtc('strategy')!;
const stratT = (strategy * px) / 1e6;

const SLATE: Item[] = [
	{ id: 'all-btc-oil-us-reserves', at: '2026-12-08T13:30:00Z', media: () => jpg(get('oil_p-market-cap'), 'all-btc-oil'),
		text: `America has about 46 billion barrels of proven crude oil in the ground.\n\nEvery bitcoin there will ever be, all 21 million, swapped for Brent at ${closeWord}’s close: ${(allBbl / 1e9).toFixed(1)} billion barrels.\n\nThat’s ${f0((allBbl / US_RES_BBL) * 100)}% of America’s proven reserves. More than you’d think, or less?`,
		reply: `US crude and lease condensate proved reserves: 45,951 million barrels at the end of 2024 (EIA). Brent $${P[close].brent_usd.toFixed(2)} a barrel, bitcoin $${f0(px)}. Weigh any amount in oil:\n` + L('preset=market-cap&commodity=oil') },
	{ id: 'ibit-metals-video', at: '2026-12-08T17:00:00Z', media: () => 'scripts/social/media/metals-blackrock-ibit.mp4',
		text: `BlackRock’s bitcoin ETF holds ${f0(ibit)} coins. We weighed them three ways at ${weekday(VID)}’s close.\n\nIn gold: ${f0(ibitGoldT)} tonnes. In silver: ${f0(Math.round(ibitSilverT / 100) * 100)} tonnes.\n\nThe third is plutonium-238, the fuel that has powered Voyager for nearly 50 years. Guess how much before it drops.`,
		reply: 'Daily closes, our dataset. Plutonium-238 has no open market, so its price is illustrative (DOE and NASA estimates). Weigh the fund in any metal:\n' + L('preset=blackrock-ibit&commodity=gold') },
	{ id: 'strategy-cash-eiffel', at: '2026-12-08T21:30:00Z', media: () => jpg(get('cash_p-strategy'), 'strategy-cash'),
		text: `Strategy holds ${f0(strategy)} bitcoin.\n\nIn $1 bills at ${closeWord}’s close: ${(strategy * px / 1e9).toFixed(1)} billion notes, about a gram each. ${f0(Math.round(stratT / 100) * 100)} tonnes of paper.\n\nThe Eiffel Tower weighs 10,100 tonnes. One company’s coins, in singles, outweigh it ${(stratT / EIFFEL_T).toFixed(1)} times. Where would you even put it?`,
		reply: `A $1 note weighs about 1 g (BEP). Eiffel Tower: 10,100 tonnes in all (SETE). Bitcoin $${f0(px)}. Stack any holder in $1 bills:\n` + L('preset=strategy&commodity=cash') },
];

await run(SLATE, OUT, `Tue 8 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
