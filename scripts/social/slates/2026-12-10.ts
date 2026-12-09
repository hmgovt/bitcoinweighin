/**
 * Thu 10 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The Pizza Day coins on Manhattan land, Strategy's coins in silver against
 * years of Mexico's silver mining (the top producer), and El Salvador's coins in Brent
 * against the country's own oil use. No video: the week of 7–13 Dec already
 * has three. Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, OZ, type Item } from './lib.ts';
import { landM2 } from '../../../src/lib/manhattan.ts';

const OUT = 'output/slates/2026-12-10';
const { P, close, prev } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The 10,000 coins of Pizza Day (22 May 2010) on Manhattan land (2014 value,
// as the site prices it). An NFL field with end zones is 360 × 160 ft.
const SQFT = 0.09290304;
const FIELD_SQFT = 57_600;
const pizza = presetBtc('pizza-day')!;
const pizzaSqft = landM2(pizza, px) / SQFT;
const pizzaAcres = (pizzaSqft * SQFT) / 4046.8564224;

// Strategy's coins in silver against Mexico, the world's biggest silver
// producer: 172.9 million oz mined in 2025, about 20% of the world's 846.6
// million (Silver Institute, World Silver Survey 2026).
const MEX_T = (172.9e6 * OZ) / 1e6;
const strategy = presetBtc('strategy')!;
const stratSilverT = (strategy * P[close].xag_per_btc * OZ) / 1e6;
const silverUsd = px / P[close].xag_per_btc;
const mexYears = stratSilverT / MEX_T;

// El Salvador's coins in Brent against its oil use: about 60,000 barrels a day
// in 2024 (EIA international data). It produces no crude of its own.
const SV_BPD = 60_000;
const sv = presetBtc('el-salvador')!;
const svBbl = sv * P[close].brent_per_btc;
const svDays = svBbl / SV_BPD;
const svSpan = svDays >= 50 && svDays <= 75 ? 'about two months' : `about ${f0(svDays)} days`;

const SLATE: Item[] = [
	{ id: 'pizza-manhattan-fields', at: '2026-12-10T13:30:00Z', media: () => jpg(get('manhattan_p-pizza-day'), 'pizza-manhattan'),
		text: `In May 2010, 10,000 bitcoin bought two pizzas.\n\nAt ${closeWord}’s close, the same coins buy ${f0(Math.round(pizzaSqft / 100) * 100)} sq ft of Manhattan land. That’s ${pizzaAcres.toFixed(2)} acres, or ${(pizzaSqft / FIELD_SQFT).toFixed(1)} American football fields.\n\nWorst trade ever, or the one that started it all?`,
		reply: `Land at its 2014 value (Barr, Smith & Kulkarni), at the Battery, illustrative. NFL field with end zones: 57,600 sq ft. Weigh the pizza coins in anything:\n` + L('preset=pizza-day&commodity=manhattan') },
	{ id: 'strategy-silver-mexico', at: '2026-12-10T17:00:00Z', media: () => jpg(get('silver_p-strategy'), 'strategy-silver'),
		text: `Mexico mines more silver than any country on Earth: ${f0(Math.round(MEX_T / 10) * 10)} tonnes last year.\n\nStrategy’s ${f0(strategy)} bitcoin, in silver at ${closeWord}’s close: ${f0(Math.round(stratSilverT / 10) * 10)} tonnes.\n\nThat’s ${mexYears.toFixed(1)} years of Mexico’s entire output, held by one company.`,
		reply: `Mexico: 172.9 million oz in 2025, a fifth of world mine supply (Silver Institute, World Silver Survey 2026). Silver $${silverUsd.toFixed(2)}/oz. Weigh Strategy’s coins in silver:\n` + L('preset=strategy&commodity=silver') },
	{ id: 'el-salvador-oil-months', at: '2026-12-10T21:30:00Z', media: () => jpg(get('oil_p-el-salvador'), 'el-salvador-oil'),
		text: `El Salvador pumps no oil of its own. It does hold ${f0(sv)} bitcoin.\n\nIn Brent at ${closeWord}’s close, those coins are ${(svBbl / 1e6).toFixed(2)} million barrels: ${svSpan} of everything the country burns.\n\nKeep the coins, or fill the tanks?`,
		reply: `El Salvador used about 60,000 barrels of oil a day in 2024 (EIA international data). Brent $${P[close].brent_usd.toFixed(2)} a barrel, bitcoin $${f0(px)}. Weigh El Salvador’s coins in oil:\n` + L('preset=el-salvador&commodity=oil') },
];

await run(SLATE, OUT, `Thu 10 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
