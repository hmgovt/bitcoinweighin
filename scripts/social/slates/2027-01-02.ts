/**
 * Sat 2 Jan 2027: three posts, written to scripts/social/WRITING.md.
 * BlackRock's bitcoin ETF in gold against the biggest gold ETF, the 10,000
 * pizza bitcoin on Manhattan land in brownstone lots, and Strategy's coins
 * in silver against the Eiffel Tower. Stills: the week of 28 Dec – 3 Jan
 * already has its three videos (Tue, Wed, Fri). Live figures.
 */
import { L, OZ, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2027-01-02';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// BlackRock's IBIT in gold against SPDR Gold Shares (GLD), 1,036.93 tonnes
// on 24 Dec 2026 (the trust's daily holdings, via MacroMicro / Jin10).
const GLD_T = 1036.93;
const ibit = presetBtc('blackrock-ibit')!;
const ibitT = (ibit * P[close].xau_per_btc * OZ) / 1e6;
const ic = card('gold', ibit, 'blackrock-ibit', close);
if (ic.big !== f0(ibitT)) throw new Error(`card says ${ic.big} t, text ${ibitT}`);
const ibitPct = Math.round((ibitT / GLD_T) * 100);

// The 10,000 pizza bitcoin on Manhattan land, in classic 20 × 100 ft
// brownstone lots (2,000 sq ft).
const PIZZA = 10000;
const pizzaSqFt = landM2(PIZZA, px) / 0.09290304;
const pc = card('manhattan', PIZZA, 'pizza-day', close);
const lots = Math.round(pizzaSqFt / 2000);

// Strategy's coins in silver against the Eiffel Tower, 10,100 tonnes in
// all, iron frame 7,300 t (SETE, toureiffel.paris key figures).
const EIFFEL_T = 10100;
const strat = presetBtc('strategy')!;
const stratT = (strat * P[close].xag_per_btc * OZ) / 1e6;
const sc = card('silver', strat, 'strategy', close);
if (sc.big !== f0(stratT)) throw new Error(`card says ${sc.big} t, text ${stratT}`);

const SLATE: Item[] = [
	{ id: 'ibit-gold-vs-gld', at: '2027-01-02T13:30:00Z', media: () => jpg(get('gold_p-blackrock-ibit'), 'ibit-gold'),
		text: `The biggest gold ETF, SPDR Gold Shares, holds about ${f0(GLD_T)} tonnes of gold. It launched in 2004.\n\nBlackRock’s bitcoin ETF launched in January 2024. Its ${f0(ibit)} bitcoin, swapped for gold at ${closeWord}’s close: ${ic.big} tonnes.\n\nThat’s ${ibitPct}% of the gold giant. Catching up, or topped out?`,
		reply: `GLD: ${GLD_T.toLocaleString('en-US')} t on 24 Dec (trust holdings). Gold $${f0(P[close].xau_usd)} an ounce. Bitcoin $${f0(px)}. IBIT coin count: Arkham, 11 Nov. Weigh it:\n` + L('preset=blackrock-ibit&commodity=gold') },
	{ id: 'pizza-manhattan-brownstones', at: '2027-01-02T17:00:00Z', media: () => jpg(get('manhattan_p-pizza-day'), 'pizza-manhattan'),
		text: `In May 2010, 10,000 bitcoin bought two pizzas.\n\nSpent on Manhattan land at ${closeWord}’s close, the same coins buy ${pc.big} acres at the Battery. About ${lots} brownstone lots, 20 by 100 ft each.\n\nTwo pizzas, or a row of ${lots} townhouses?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), spread evenly, illustrative. Bitcoin $${f0(px)}. Spend any stack on the island:\n` + L('preset=pizza-day&commodity=manhattan') },
	{ id: 'strategy-silver-eiffel', at: '2027-01-02T21:30:00Z', media: () => jpg(get('silver_p-strategy'), 'strategy-silver'),
		text: `The Eiffel Tower, iron frame, lifts and all, comes to ${f0(EIFFEL_T)} tonnes.\n\nStrategy’s ${f0(strat)} bitcoin, swapped for silver at ${closeWord}’s close: ${sc.big} tonnes.\n\n${(stratT / EIFFEL_T).toFixed(1)} Eiffel Towers of solid silver, held by one company. Bold, or reckless?`,
		reply: `Eiffel Tower: 10,100 t in all (SETE). Silver $${P[close].xag_usd.toFixed(2)} an ounce. Bitcoin $${f0(px)}. Coin count: Arkham, 11 Nov. Weigh it:\n` + L('preset=strategy&commodity=silver') },
];

await run(SLATE, OUT, `Sat 2 Jan · close ${close} ($${f0(px)}), previous ${prev}`);
