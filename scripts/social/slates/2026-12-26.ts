/**
 * Sat 26 Dec 2026: three posts, written to scripts/social/WRITING.md.
 * The 10,000 pizza coins in plutonium-238 against America's yearly output
 * target, Satoshi's coins in $1 bills stacked down toward the centre of the
 * Earth, and the US government's coins in Brent against America's own oil
 * use. No video: the week of 21–27 Dec already has three (Mon, Tue, Thu).
 * Live figures. See lib.ts for how to run it.
 */
import { L, f0, images, loadPrices, presetBtc, run, weekday, type Item } from './lib.ts';

const OUT = 'output/slates/2026-12-26';
const { P, close, prev, card } = await loadPrices();
const { get, jpg } = images(OUT);
const closeWord = weekday(close);
const px = P[close].btc_usd;

// The pizza coins in plutonium-238 against the US target of 1.5 kg of
// plutonium-238 oxide fuel a year (DOE, Feb 2025). Price illustrative.
const TARGET_KG = 1.5;
const pizza = presetBtc('pizza-day')!;
const pk = card('pu238', pizza, 'pizza-day');
if (pk.unit.trim() !== 'kg') throw new Error(`pu238 card unit ${pk.unit}`);
const puKg = Number(pk.big.replace(/,/g, ''));
const puYears = puKg / TARGET_KG;

// Satoshi's coins in $1 bills (0.10922 mm each) against the Earth's mean
// radius, 6,371 km (NASA).
const EARTH_R = 6371;
const sat = presetBtc('satoshi')!;
const satKm = (sat * px * 0.10922) / 1e6;
const sc = card('cash', sat, 'satoshi');
const cardKm = sc.subs[0].match(/([\d,.]+) km/)?.[1];
if (!cardKm || Math.abs(Number(cardKm.replace(/,/g, '')) - satKm) > 1) throw new Error(`cash card says ${sc.subs[0]}, text ${satKm} km`);
const coreLine = satKm >= EARTH_R
	? `Drilled straight down, that’s past the centre of the Earth, 6,371 km below your feet.`
	: `Drilled straight down, that’s ${f0((satKm / EARTH_R) * 100)}% of the way to the centre of the Earth.`;

// The US government's coins in Brent against US oil use: about 20.25
// million barrels a day in 2023 (EIA).
const US_BBL_DAY = 20.25e6;
const gov = presetBtc('us-govt')!;
const row = P[close] as unknown as { brent_usd: number; brent_per_btc: number };
const govBbl = gov * row.brent_per_btc;
const usDays = govBbl / US_BBL_DAY;

const SLATE: Item[] = [
	{ id: 'pizza-pu238-years', at: '2026-12-26T13:30:00Z', media: () => jpg(get('pu238_p-pizza-day'), 'pizza-pu238'),
		text: `In 2010, 10,000 bitcoin bought two pizzas.\n\nIn plutonium-238, the fuel that powers NASA’s deep-space probes, those coins buy ${pk.big} kg at ${closeWord}’s close.\n\nAmerica aims to make 1.5 kg a year. That’s ${f0(puYears)} years of output. Pizza, or a space programme?`,
		reply: `US target: 1.5 kg a year of plutonium-238 oxide fuel (DOE). No open market, so the price is illustrative (DOE and NASA estimates). Weigh any stack:\n` + L('preset=pizza-day&commodity=pu238') },
	{ id: 'satoshi-cash-earth-core', at: '2026-12-26T17:00:00Z', media: () => jpg(get('cash_p-satoshi'), 'satoshi-cash'),
		text: `Satoshi’s ${f0(sat)} bitcoin haven’t moved since 2010.\n\nPaid out in $1 bills at ${closeWord}’s close and stacked in one column: ${f0(satKm)} km.\n\n${coreLine} What price gets it to the core?`,
		reply: `Earth’s mean radius: 6,371 km (NASA). One $1 bill: 0.109 mm. Bitcoin $${f0(px)}; it reaches the centre at $${f0((px * EARTH_R) / satKm)}. Coins: Lerner’s Patoshi research. Stack it:\n` + L('preset=satoshi&commodity=cash') },
	{ id: 'govt-oil-us-days', at: '2026-12-26T21:30:00Z', media: () => jpg(get('oil_p-us-govt'), 'govt-oil'),
		text: `America burns about 20 million barrels of oil a day.\n\nThe US government’s ${f0(gov)} bitcoin, mostly seized, swapped for Brent at ${closeWord}’s close: ${f0(govBbl / 1e6)} million barrels.\n\nEnough to run the whole country for ${usDays.toFixed(1)} days. Strategic reserve, or rounding error?`,
		reply: `US oil use: about 20.25 million barrels a day in 2023 (EIA). Brent $${row.brent_usd.toFixed(2)} a barrel. Coin count: Arkham, 11 Nov. Weigh it:\n` + L('preset=us-govt&commodity=oil') },
];

await run(SLATE, OUT, `Sat 26 Dec · close ${close} ($${f0(px)}), previous ${prev}`);
