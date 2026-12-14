/**
 * Tue 15 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The 10,000 pizza coins in gold, per slice; El Salvador's coins in $1 bills
 * against the atmosphere; and the US government's coins in silver against
 * every US silver mine. No video today (video days this week: Mon, then two
 * more to come). Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-15';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The pizza coins in gold, split across two large pizzas of 8 slices each
// (the slice count is ours, stated in the post).
const pizza = presetBtc('pizza-day')!;
const pizzaT = (pizza * P[close].xau_per_btc * OZ) / 1e6;
const pc = card('gold', pizza, 'pizza-day');
if (pc.unit.trim() !== 't' || pc.big !== pizzaT.toFixed(2)) throw new Error(`pizza gold card ${pc.big}${pc.unit} vs ${pizzaT}`);
const sliceKg = (pizzaT * 1000) / 16;

// El Salvador's coins in $1 bills (0.10922 mm each). In the US Standard
// Atmosphere (1976), pressure at 32 km is under 1% of sea level, so a stack
// taller than that tops more than 99% of the air by mass.
const sv = presetBtc('el-salvador')!;
const sc = card('cash', sv, 'el-salvador');
const svKm = (sv * px * 0.10922) / 1e6;
if (!sc.subs[0].includes(`${svKm.toFixed(1)} km`)) throw new Error(`cash card says ${sc.subs[0]}, text ${svKm.toFixed(1)} km`);
const airLine = svKm >= 32
	? 'The top would sit above 99% of Earth’s air. You’d need a pressure suit to stand on it.'
	: `Higher than ${f0(svKm / 10.7)} cruising airliners stacked up.`;

// The US government's coins in silver against US silver mine output:
// about 1,100 tonnes in 2025 (USGS Mineral Commodity Summaries 2026).
const US_MINE_T = 1100;
const govt = presetBtc('us-govt')!;
const gc = card('silver', govt, 'us-govt');
const govtT = Number(gc.big.replace(/,/g, ''));
if (gc.unit.trim() !== 't') throw new Error(`silver card unit ${gc.unit}`);

const SLATE: Item[] = [
	{ id: 'pizza-gold-slices', at: '2026-12-15T13:30:00Z', media: () => jpg(get('gold_p-pizza-day'), 'pizza-gold'),
		text: `May 2010: 10,000 bitcoin for two large pizzas.\n\nSwapped for gold at ${closeWord}’s close: ${pc.big} tonnes.\n\nCut each pizza into 8 slices and every slice is worth ${f0(Math.round(sliceKg))} kg of gold. Would you still have eaten it?`,
		reply: `Gold $${f0(P[close].xau_usd)} an ounce, bitcoin $${f0(px)}. Eight slices a pizza is our assumption, not part of the 2010 story. Weigh the pizza coins:\n` + L('preset=pizza-day&commodity=gold') },
	{ id: 'el-salvador-cash-air', at: '2026-12-15T17:00:00Z', media: () => jpg(get('cash_p-el-salvador'), 'el-salvador-cash'),
		text: `El Salvador’s national reserve: ${f0(sv)} bitcoin at our last count, a whole country’s stack.\n\nPaid out at ${closeWord}’s close in $1 bills and stacked: ${svKm.toFixed(1)} km tall.\n\n${airLine} Big reserve, or small?`,
		reply: `A $1 bill is 0.109 mm thick. Under 1% of the air’s mass lies above 32 km (US Standard Atmosphere, 1976). Bitcoin $${f0(px)}. Stack any holder:\n` + L('preset=el-salvador&commodity=cash') },
	{ id: 'govt-silver-us-mines', at: '2026-12-15T21:30:00Z', media: () => jpg(get('silver_p-us-govt'), 'govt-silver'),
		text: `Every silver mine in the United States together produced about 1,100 tonnes last year.\n\nThe US government’s ${f0(govt)} bitcoin, swapped for silver at ${closeWord}’s close: ${gc.big} tonnes.\n\nThat’s ${f0(govtT / US_MINE_T)} years of American silver mining. Which reserve would you keep?`,
		reply: `US mine output: about 1,100 t in 2025 (USGS, Mineral Commodity Summaries 2026). Silver $${P[close].xag_usd.toFixed(2)} an ounce. Weigh any holder in silver:\n` + L('preset=us-govt&commodity=silver') },
];

await run(SLATE, OUT, `Tue 15 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
